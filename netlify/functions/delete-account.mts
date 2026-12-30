// Deletes the signed-in person's account. The page asks twice before calling this.
import type { Config, Context } from "@netlify/functions";
import { admin } from "@netlify/identity";
import { signedInAs } from "../lib/access.ts";

export default async (req: Request, context: Context) => {
  // Another site can't send this header without permission, so it can't delete an account on someone's behalf.
  if (req.headers.get("x-confirm") !== "delete") return Response.json({ error: "not confirmed" }, { status: 400 });
  const user = await signedInAs(context);
  if (!user) return Response.json({ error: "sign in to continue" }, { status: 401 });
  if (user.id === "local") return Response.json({ error: "there are no accounts here" }, { status: 400 });
  try {
    await admin.deleteUser(user.id);
  } catch (e) {
    console.error("Could not delete an account:", e);
    return Response.json({ error: "your account could not be deleted, try again" }, { status: 502 });
  }
  return Response.json({ deleted: true });
};

export const config: Config = { path: "/api/delete-account", method: "POST" };
