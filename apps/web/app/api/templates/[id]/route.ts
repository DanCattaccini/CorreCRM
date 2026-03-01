import { NextRequest } from "next/server";
import { eq, and } from "drizzle-orm";
import { withAuth, jsonResponse } from "@/lib/api-utils";
import { db } from "@correcrm/db";
import { templates } from "@correcrm/db";
import { updateTemplateSchema } from "@correcrm/shared";

export const GET = (
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    const [row] = await db
      .select()
      .from(templates)
      .where(
        and(
          eq(templates.id, id),
          eq(templates.workspaceId, workspaceId)
        )
      )
      .limit(1);
    if (!row) return jsonResponse({ error: "Template não encontrado" }, 404);
    return jsonResponse(row);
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
    const parsed = updateTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        400
      );
    }
    const updatePayload: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.type !== undefined) updatePayload.type = parsed.data.type;
    if (parsed.data.title !== undefined) updatePayload.title = parsed.data.title;
    if (parsed.data.content !== undefined) updatePayload.content = parsed.data.content;
    if (parsed.data.placeholders !== undefined)
      updatePayload.placeholders = parsed.data.placeholders;

    const [updated] = await db
      .update(templates)
      .set(updatePayload as typeof templates.$inferInsert)
      .where(
        and(
          eq(templates.id, id),
          eq(templates.workspaceId, workspaceId)
        )
      )
      .returning();
    if (!updated) return jsonResponse({ error: "Template não encontrado" }, 404);
    return jsonResponse(updated);
  });

export const DELETE = (
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    const [deleted] = await db
      .delete(templates)
      .where(
        and(
          eq(templates.id, id),
          eq(templates.workspaceId, workspaceId)
        )
      )
      .returning({ id: templates.id });
    if (!deleted) return jsonResponse({ error: "Template não encontrado" }, 404);
    return new Response(null, { status: 204 });
  });
