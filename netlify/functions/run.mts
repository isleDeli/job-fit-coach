// Background job: collects the postings, runs the analysis and stores the result.
import type { Config } from "@netlify/functions";
import { giveBack } from "../lib/access.ts";
import { type Job, jobs, samples, validJobId } from "../lib/jobs.ts";
import { analyze, fetchPostings, levelForYears, type Posting, postingFromPaste, preparePostings, singular, slug } from "../lib/pipeline.ts";

// The same live search within a day reuses its postings instead of paying for a new scrape.
const REUSE_MS = 24 * 60 * 60 * 1000;

async function getPostings(job: Job): Promise<{ postings: Posting[]; source: string } | null> {
  if (job.paste) return { postings: postingFromPaste(job.posting), source: "pasted" };
  const key = slug(singular(job.role), job.city);
  if (job.live) {
    const level = levelForYears(job.years);
    const recentKey = `recent/${key}/${level ?? "any"}`;
    try {
      const recent = (await samples().get(recentKey, { type: "json" })) as { at: number; postings: Posting[] } | null;
      if (recent && Date.now() - recent.at < REUSE_MS) return { postings: recent.postings, source: "live" };
      const postings = preparePostings(await fetchPostings(job.role, job.city, level));
      if (postings.length) {
        await samples().setJSON(key, postings);
        // A thin result isn't reused, so the next search can do better.
        if (postings.length >= 10) await samples().setJSON(recentKey, { at: Date.now(), postings });
        return { postings, source: "live" };
      }
    } catch (e) {
      console.error("Live search failed, using a saved sample:", e);
    }
  }
  const saved = (await samples().get(key, { type: "json" })) as Posting[] | null;
  if (saved) return { postings: saved, source: "sample" };
  // Otherwise use the postings saved from another search, if there are any.
  const other = (await samples().list()).blobs.find((b) => !b.key.startsWith("recent/"));
  const postings = other && ((await samples().get(other.key, { type: "json" })) as Posting[] | null);
  return postings ? { postings, source: "sample-other" } : null;
}

export default async (req: Request) => {
  const id = new URL(req.url).searchParams.get("id");
  if (!validJobId(id)) return;
  const job = (await jobs().get(`input/${id}`, { type: "json" })) as Job | null;
  if (!job) return; // already started
  if (!(await jobs().set(`started/${id}`, "", { onlyIfNew: true })).modified) return;
  await jobs().delete(`input/${id}`); // the resume is not kept

  let result: object;
  try {
    const found = await getPostings(job);
    result = found ? {
      report: await analyze({ ...job, postings: found.postings }),
      level: levelForYears(job.years),
      source: found.source,
      postings: found.postings.map(({ title, company, url }) => ({ title, company, url })),
    } : {
      error: job.live ? "the live search found no postings" : "no saved postings yet: try a live search",
    };
  } catch (e) {
    console.error("Analysis failed:", e);
    result = { error: "the analysis failed" };
  }
  if ("error" in result) await giveBack(job.slot);
  await jobs().setJSON(`result/${id}`, result);
};

export const config: Config = { path: "/api/run", method: "POST", background: true };
