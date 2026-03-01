import { NextRequest } from "next/server";
import { eq, and, gte, lte, sql, asc } from "drizzle-orm";
import { withAuth, jsonResponse } from "@/lib/api-utils";
import { db } from "@correcrm/db";
import { nextActions, opportunities, contacts } from "@correcrm/db";
import { createActionSchema } from "@correcrm/shared";

function parseParams(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") ?? "20", 10)));
  const status = searchParams.get("status") || undefined;
  const from = searchParams.get("from") || undefined;
  const to = searchParams.get("to") || undefined;
  const opportunityId = searchParams.get("opportunityId") || undefined;
  return { page, pageSize, status, from, to, opportunityId };
}

export const GET = (req: NextRequest) =>
  withAuth(async (workspaceId) => {
    const { searchParams } = new URL(req.url);
  const { page, pageSize, status, from, to, opportunityId } = parseParams(searchParams);
  const offset = (page - 1) * pageSize;

    let where = eq(nextActions.workspaceId, workspaceId);
    if (status) {
      where = and(where, eq(nextActions.status, status as "OPEN" | "DONE"))!;
    }
    if (from) {
      where = and(where, gte(nextActions.dueAt, new Date(from)))!;
    }
    if (to) {
      where = and(where, lte(nextActions.dueAt, new Date(to)))!;
    }
    if (opportunityId) {
      where = and(where, eq(nextActions.opportunityId, opportunityId))!;
    }

    const [rows, countResult] = await Promise.all([
      db
        .select()
        .from(nextActions)
        .where(where)
        .orderBy(asc(nextActions.dueAt))
        .limit(pageSize)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(nextActions)
        .where(where),
    ]);
    const total = countResult[0]?.count ?? 0;

    const withOpp = await Promise.all(
      rows.map(async (action) => {
        const [opp] = await db
          .select()
          .from(opportunities)
          .where(eq(opportunities.id, action.opportunityId))
          .limit(1);
        if (!opp) return { ...action, opportunity: null };
        const [contact] = await db
          .select()
          .from(contacts)
          .where(eq(contacts.id, opp.contactId))
          .limit(1);
        return {
          ...action,
          opportunity: { ...opp, contact: contact ?? null },
        };
      })
    );

    return jsonResponse({ data: withOpp, total, page, pageSize });
  });

export const POST = (req: NextRequest) =>
  withAuth(async (workspaceId) => {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: "JSON inválido" }, 400);
    }
    const parsed = createActionSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        400
      );
    }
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
    if (!opp) {
      return jsonResponse({ error: "Oportunidade não encontrada" }, 404);
    }
    const [inserted] = await db
      .insert(nextActions)
      .values({
        workspaceId,
        opportunityId: parsed.data.opportunityId,
        dueAt: new Date(parsed.data.dueAt),
        type: parsed.data.type ?? "OTHER",
        description: parsed.data.description ?? "",
        status: parsed.data.status ?? "OPEN",
      })
      .returning();
    return jsonResponse(inserted!, 201);
  });
