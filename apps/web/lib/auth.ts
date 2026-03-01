import { eq } from "drizzle-orm";
import { db, workspaces } from "@correcrm/db";

export async function getWorkspaceId(userId: string): Promise<string> {
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerUserId, userId))
    .limit(1);

  if (ws) return ws.id;

  const [created] = await db
    .insert(workspaces)
    .values({ ownerUserId: userId, name: "Meu Workspace" })
    .returning({ id: workspaces.id });

  if (!created) throw new Error("Failed to create workspace");
  return created.id;
}
