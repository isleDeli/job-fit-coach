// Tells the page who is signed in and how many analyses they have left today.
import type { Config, Context } from "@netlify/functions";
import { analysesLeft, signedInAs } from "../lib/access.ts";

export default async (_req: Request, context: Context) => {
  const user = await signedInAs(context);
  const body = user
    ? { signedIn: true, email: user.email, left: await analysesLeft(user.id, context) }
    : { signedIn: false };
  return Response.json(body, { headers: { "cache-control": "no-store" } });
};

export const config: Config = { path: "/api/session", method: "GET" };
