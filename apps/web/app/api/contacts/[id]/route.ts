import { NextRequest } from "next/server";
import { eq, and } from "drizzle-orm";
import { withAuth, jsonResponse } from "@/lib/api-utils";
import { db } from "@correcrm/db";
import { contacts } from "@correcrm/db";
import { updateContactSchema } from "@correcrm/shared";

export const GET = (
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    const [row] = await db
      .select()
      .from(contacts)
      .where(and(eq(contacts.id, id), eq(contacts.workspaceId, workspaceId)))
      .limit(1);
    if (!row) return jsonResponse({ error: "Contato não encontrado" }, 404);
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
    const parsed = updateContactSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        400
      );
    }
    const [updated] = await db
      .update(contacts)
      .set({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .where(and(eq(contacts.id, id), eq(contacts.workspaceId, workspaceId)))
      .returning();
    if (!updated) return jsonResponse({ error: "Contato não encontrado" }, 404);
    return jsonResponse(updated);
  });

export const DELETE = (
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) =>
  withAuth(async (workspaceId) => {
    const { id } = await params;
    const [deleted] = await db
      .delete(contacts)
      .where(and(eq(contacts.id, id), eq(contacts.workspaceId, workspaceId)))
      .returning({ id: contacts.id });
    if (!deleted) return jsonResponse({ error: "Contato não encontrado" }, 404);
    return new Response(null, { status: 204 });
  });
