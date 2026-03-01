import { NextRequest } from "next/server";
import { eq, and, ilike, sql, desc } from "drizzle-orm";
import { withAuth, jsonResponse, parseSearchParams } from "@/lib/api-utils";
import { db } from "@correcrm/db";
import { opportunities, contacts } from "@correcrm/db";
import { createOpportunitySchema } from "@correcrm/shared";

export const GET = (req: NextRequest) =>
  withAuth(async (workspaceId) => {
    const { searchParams } = new URL(req.url);
    const { page, pageSize, search } = parseSearchParams(searchParams);
    const stage = searchParams.get("stage") || undefined;
    const offset = (page - 1) * pageSize;

    let where = eq(opportunities.workspaceId, workspaceId);
    if (stage) {
      where = and(where, eq(opportunities.stage, stage as "NEW" | "TALKING" | "PROPOSAL" | "WON" | "LOST"))!;
    }
    if (search) {
      where = and(where, ilike(opportunities.title, `%${search}%`))!;
    }

    const [rows, countResult] = await Promise.all([
      db
        .select()
        .from(opportunities)
        .where(where)
        .orderBy(desc(opportunities.updatedAt))
        .limit(pageSize)
        .offset(offset),
      db.select({ count: sql<number>`count(*)::int` }).from(opportunities).where(where),
    ]);
    const total = countResult[0]?.count ?? 0;
    return jsonResponse({ data: rows, total, page, pageSize });
  });

export const POST = (req: NextRequest) =>
  withAuth(async (workspaceId) => {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: "JSON inválido" }, 400);
    }
    const parsed = createOpportunitySchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        400
      );
    }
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
    if (!contact) {
      return jsonResponse({ error: "Contato não encontrado" }, 404);
    }
    const [inserted] = await db
      .insert(opportunities)
      .values({
        workspaceId,
        contactId: parsed.data.contactId,
        stage: parsed.data.stage ?? "NEW",
        title: parsed.data.title,
        valueEstimatedCents: parsed.data.valueEstimatedCents ?? null,
        currency: parsed.data.currency ?? "BRL",
        source: parsed.data.source ?? "OTHER",
        lastInteractionAt: parsed.data.lastInteractionAt
          ? new Date(parsed.data.lastInteractionAt)
          : null,
      })
      .returning();
    return jsonResponse(inserted!, 201);
  });
