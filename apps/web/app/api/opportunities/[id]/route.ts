import { NextRequest } from "next/server";
import { eq, and } from "drizzle-orm";
import { withAuth, jsonResponse } from "@/lib/api-utils";
import { db } from "@correcrm/db";
import { opportunities, contacts } from "@correcrm/db";
import { updateOpportunitySchema } from "@correcrm/shared";

export const GET = (
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    const [row] = await db
      .select()
      .from(opportunities)
      .where(
        and(
          eq(opportunities.id, id),
          eq(opportunities.workspaceId, workspaceId)
        )
      )
      .limit(1);
    if (!row) return jsonResponse({ error: "Oportunidade não encontrada" }, 404);
    const [contact] = await db
      .select()
      .from(contacts)
      .where(eq(contacts.id, row.contactId))
      .limit(1);
    return jsonResponse({ ...row, contact: contact ?? null });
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
    const parsed = updateOpportunitySchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        400
      );
    }
    if (parsed.data.contactId) {
      const [contact] = await db
        .select()
        .from(contacts)
        .where(
          and(
            eq(contacts.id, parsed.data.contactId),
            eq(contacts.workspaceId, workspaceId)
          )
        )
        .limit(1);
      if (!contact) return jsonResponse({ error: "Contato não encontrado" }, 404);
    }
    const updatePayload: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.stage !== undefined) updatePayload.stage = parsed.data.stage;
    if (parsed.data.title !== undefined) updatePayload.title = parsed.data.title;
    if (parsed.data.valueEstimatedCents !== undefined)
      updatePayload.valueEstimatedCents = parsed.data.valueEstimatedCents;
    if (parsed.data.currency !== undefined) updatePayload.currency = parsed.data.currency;
    if (parsed.data.source !== undefined) updatePayload.source = parsed.data.source;
    if (parsed.data.lastInteractionAt !== undefined)
      updatePayload.lastInteractionAt = parsed.data.lastInteractionAt
        ? new Date(parsed.data.lastInteractionAt)
        : null;
    if (parsed.data.contactId !== undefined) updatePayload.contactId = parsed.data.contactId;

    const [updated] = await db
      .update(opportunities)
      .set(updatePayload as typeof opportunities.$inferInsert)
      .where(
        and(
          eq(opportunities.id, id),
          eq(opportunities.workspaceId, workspaceId)
        )
      )
      .returning();
    if (!updated) return jsonResponse({ error: "Oportunidade não encontrada" }, 404);
    return jsonResponse(updated);
  });

export const DELETE = (
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    const [deleted] = await db
      .delete(opportunities)
      .where(
        and(
          eq(opportunities.id, id),
          eq(opportunities.workspaceId, workspaceId)
        )
      )
      .returning({ id: opportunities.id });
    if (!deleted) return jsonResponse({ error: "Oportunidade não encontrada" }, 404);
    return new Response(null, { status: 204 });
  });
