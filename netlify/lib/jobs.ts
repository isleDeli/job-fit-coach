import { getStore } from "@netlify/blobs";

export type Job = {
  role: string; city: string; years: number | null; paste: boolean; posting: string;
  live: boolean; resumeText: string; resumePdf: string | null;
  slot: string; // the daily search this job used
};

const MAX_AGE_MS = 60 * 60 * 1000;

/** Holds "input/<id>" (deleted when the job starts), "started/<id>" and "result/<id>" (deleted once delivered). */
export const jobs = () => getStore({ name: "jobs", consistency: "strong" });
export const samples = () => getStore({ name: "samples", consistency: "strong" });

export const newJobId = () => `${Date.now()}-${crypto.randomUUID()}`;
export const validJobId = (id: string | null): id is string => !!id && /^\d{13}-[0-9a-f-]{36}$/.test(id);

/** Removes anything left behind by a tab that was closed before its report arrived. */
export async function sweepOldJobs() {
  const { blobs } = await jobs().list();
  const old = blobs.filter((b) => Number(b.key.split("/")[1]?.slice(0, 13)) < Date.now() - MAX_AGE_MS);
  await Promise.all(old.map((b) => jobs().delete(b.key)));
}
