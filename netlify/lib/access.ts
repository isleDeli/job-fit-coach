// Who may run an analysis, and how many they get each day.
import { getStore } from "@netlify/blobs";
import type { Context } from "@netlify/functions";
import { getUser } from "@netlify/identity";

const usage = () => getStore({ name: "usage", consistency: "strong" });
const today = () => new Date().toISOString().slice(0, 10); // days change at midnight UTC

/** Netlify Identity doesn't run under `netlify dev`, so sign-in and default limits are off there. */
const isLocal = (context: Context) => context.deploy.context === "dev";

function limit(name: string, fallback: number, context: Context): number {
  const value = Netlify.env.get(name);
  if (value && /^\d+$/.test(value)) return Number(value);
  return isLocal(context) ? Infinity : fallback;
}
const personLimit = (context: Context) => limit("DAILY_LIMIT_PER_PERSON", 3, context);
const totalLimit = (context: Context) => limit("DAILY_LIMIT_TOTAL", 25, context);

export async function signedInAs(context: Context): Promise<{ id: string; email: string } | null> {
  if (isLocal(context)) return { id: "local", email: "" };
  const user = await getUser();
  return user && { id: user.id, email: user.email ?? "" };
}

/** Each analysis takes a numbered slot that can only be created once, so two requests can't share one. */
async function takeSlot(prefix: string, max: number): Promise<string | null> {
  const taken = new Set((await usage().list({ prefix })).blobs.map((b) => b.key));
  for (let n = 1; n <= max; n++) {
    const slot = prefix + n;
    if (!taken.has(slot) && (await usage().set(slot, "", { onlyIfNew: true })).modified) return slot;
  }
  return null;
}

const personPrefix = (id: string) => `${today()}/person/${id}/`;

export async function useAnalysis(id: string, context: Context): Promise<{ slot: string } | { error: string }> {
  const max = personLimit(context);
  const slot = await takeSlot(personPrefix(id), max);
  if (!slot) return { error: `you've used today's ${max} ${max === 1 ? "search" : "searches"}, come back tomorrow` };
  if (await takeSlot(`${today()}/all/`, totalLimit(context))) return { slot };
  await giveBack(slot);
  return { error: "all of today's searches are taken, come back tomorrow" };
}

/** Returns a failed analysis to the person. The overall count keeps it, because it may have cost money. */
export const giveBack = (slot: string) => usage().delete(slot);

/** Analyses left today, or null when there is no limit. */
export async function analysesLeft(id: string, context: Context): Promise<number | null> {
  const max = personLimit(context);
  if (max === Infinity) return null;
  const { blobs } = await usage().list({ prefix: personPrefix(id) });
  return Math.max(0, max - blobs.length);
}

export async function sweepOldUsage() {
  const { blobs } = await usage().list();
  const old = blobs.filter((b) => b.key.slice(0, 10) < today());
  await Promise.all(old.map((b) => usage().delete(b.key)));
}
