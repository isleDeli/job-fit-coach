// Polled by the page: 202 while the job runs, then the report once, after which it is deleted.
import type { Config, Context } from "@netlify/functions";
import { jobs, validJobId } from "../lib/jobs.ts";

export default async (req: Request, context: Context) => {
  const id = new URL(req.url).searchParams.get("id");
  if (!validJobId(id)) return Response.json({ error: "unknown report" }, { status: 400 });
  const result = await jobs().get(`result/${id}`, { type: "json" });
  if (!result) return Response.json({ pending: true }, { status: 202 });
  context.waitUntil(jobs().delete(`result/${id}`));
  return Response.json(result, { status: result.error ? 502 : 200 });
};

export const config: Config = { path: "/api/report", method: "GET" };
