import { NextRequest } from "next/server";
import { eq, and } from "drizzle-orm";
import { withAuth, jsonResponse } from "@/lib/api-utils";
import { db } from "@correcrm/db";
import { nextActions, opportunities, contacts } from "@correcrm/db";
import { updateActionSchema } from "@correcrm/shared";

export const GET = (
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    const [row] = await db
      .select()
      .from(nextActions)
      .where(
        and(
          eq(nextActions.id, id),
          eq(nextActions.workspaceId, workspaceId)
        )
      )
      .limit(1);
    if (!row) return jsonResponse({ error: "Ação não encontrada" }, 404);
    const [opp] = await db
      .select()
      .from(opportunities)
      .where(eq(opportunities.id, row.opportunityId))
      .limit(1);
    if (!opp) return jsonResponse(row);
    const [contact] = await db
      .select()
      .from(contacts)
      .where(eq(contacts.id, opp.contactId))
      .limit(1);
    return jsonResponse({
      ...row,
      opportunity: { ...opp, contact: contact ?? null },
    });
  });

export const PATCH = (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: "JSON inválido" }, 400);
    }
    const parsed = updateActionSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        400
      );
    }
    if (parsed.data.opportunityId) {
      const [opp] = await db
        .select()
        .from(opportunities)
        .where(
          and(
            eq(opportunities.id, parsed.data.opportunityId),
            eq(opportunities.workspaceId, workspaceId)
          )
        )
        .limit(1);
      if (!opp) return jsonResponse({ error: "Oportunidade não encontrada" }, 404);
    }
    const updatePayload: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.dueAt !== undefined) updatePayload.dueAt = new Date(parsed.data.dueAt);
    if (parsed.data.type !== undefined) updatePayload.type = parsed.data.type;
    if (parsed.data.description !== undefined) updatePayload.description = parsed.data.description;
    if (parsed.data.status !== undefined) updatePayload.status = parsed.data.status;
    if (parsed.data.opportunityId !== undefined)
      updatePayload.opportunityId = parsed.data.opportunityId;

    const [updated] = await db
      .update(nextActions)
      .set(updatePayload as typeof nextActions.$inferInsert)
      .where(
        and(
          eq(nextActions.id, id),
          eq(nextActions.workspaceId, workspaceId)
        )
      )
      .returning();
    if (!updated) return jsonResponse({ error: "Ação não encontrada" }, 404);
    return jsonResponse(updated);
  });

export const DELETE = (
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    const [deleted] = await db
      .delete(nextActions)
      .where(
        and(
          eq(nextActions.id, id),
          eq(nextActions.workspaceId, workspaceId)
        )
      )
      .returning({ id: nextActions.id });
    if (!deleted) return jsonResponse({ error: "Ação não encontrada" }, 404);
    return new Response(null, { status: 204 });
  });
