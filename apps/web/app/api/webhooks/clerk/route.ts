import { Webhook } from "svix";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db, workspaces } from "@correcrm/db";

export async function POST(req: Request) {
  const headerList = await headers();
  const svixId = headerList.get("svix-id");
  const svixTimestamp = headerList.get("svix-timestamp");
  const svixSignature = headerList.get("svix-signature");
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret || !svixId || !svixTimestamp || !svixSignature) {
    return new Response("Bad request", { status: 400 });
  }
  const body = await req.text();
  const wh = new Webhook(secret);
  let event: { type: string; data: { id: string } };
  try {
    event = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as { type: string; data: { id: string } };
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }
  if (event.type === "user.created") {
    const userId = event.data.id;
    const existing = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.ownerUserId, userId))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(workspaces).values({
        ownerUserId: userId,
        name: "Meu Workspace",
      });
    }
  }
  return new Response(null, { status: 204 });
}
