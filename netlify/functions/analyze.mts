// Checks the sign-in, the form, its size and the daily limits, stores it as a job, and returns the job id. The page then starts /api/run.
import type { Config, Context } from "@netlify/functions";
import { signedInAs, sweepOldUsage, useAnalysis } from "../lib/access.ts";
import { type Job, jobs, newJobId, sweepOldJobs } from "../lib/jobs.ts";
import { pdfProblem, textProblem } from "../lib/size.ts";

const MAX_PDF_BYTES = 4 * 1024 * 1024; // Netlify caps a request near 4.5 MB of binary data

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export default async (req: Request, context: Context) => {
  const user = await signedInAs(context);
  if (!user) return fail("sign in to continue", 401);

  const form = await req.formData();
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const years = field("years");
  const job: Job = {
    role: field("role").slice(0, 60),
    city: field("city").slice(0, 40),
    years: /^\d+$/.test(years) ? Number(years) : null,
    paste: field("mode") === "paste",
    posting: field("posting"),
    live: field("use_saved") === "false",
    resumeText: field("resume_text"),
    resumePdf: null,
    slot: "",
  };
  if (!job.role) return fail("add the role you want");
  const tooLong = textProblem(job.resumeText, job.posting);
  if (tooLong) return fail(tooLong);

  const resume = form.get("resume");
  if (resume instanceof File && resume.size) {
    if (resume.size > MAX_PDF_BYTES) return fail("that PDF is too big, make it smaller: 4 MB at most");
    const bytes = Buffer.from(await resume.arrayBuffer());
    if (bytes.subarray(0, 4).toString() !== "%PDF") return fail("the resume file isn't a PDF");
    const problem = await pdfProblem(bytes);
    if (problem) return fail(problem);
    job.resumePdf = bytes.toString("base64");
  }
  if (!job.resumePdf && !job.resumeText) return fail("add a resume to begin");
  if (job.paste && !job.posting) return fail("paste a job posting");

  const used = await useAnalysis(user.id, context);
  if ("error" in used) return fail(used.error, 429);
  job.slot = used.slot;

  const id = newJobId();
  await jobs().setJSON(`input/${id}`, job);
  context.waitUntil(Promise.all([sweepOldJobs(), sweepOldUsage()]));
  return Response.json({ id }, { status: 202 });
};

export const config: Config = { path: "/api/analyze", method: "POST" };
