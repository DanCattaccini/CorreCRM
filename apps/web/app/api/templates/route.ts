import { NextRequest } from "next/server";
import { eq, and, sql, desc } from "drizzle-orm";
import { withAuth, jsonResponse, parseSearchParams } from "@/lib/api-utils";
import { db } from "@correcrm/db";
import { templates } from "@correcrm/db";
import { createTemplateSchema } from "@correcrm/shared";

export const GET = (req: NextRequest) =>
  withAuth(async (workspaceId) => {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || undefined;
    const { page, pageSize } = parseSearchParams(searchParams);
    const offset = (page - 1) * pageSize;

    let where = eq(templates.workspaceId, workspaceId);
    if (type) {
      where = and(where, eq(templates.type, type as "MESSAGE" | "PROPOSAL"))!;
    }

    const [rows, countResult] = await Promise.all([
      db
        .select()
        .from(templates)
        .where(where)
        .orderBy(desc(templates.updatedAt))
        .limit(pageSize)
        .offset(offset),
      db.select({ count: sql<number>`count(*)::int` }).from(templates).where(where),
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
    const parsed = createTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        400
      );
    }
    const [inserted] = await db
      .insert(templates)
      .values({
        workspaceId,
        type: parsed.data.type,
        title: parsed.data.title,
        content: parsed.data.content ?? "",
        placeholders: (parsed.data.placeholders ?? []) as string[],
      })
      .returning();
    return jsonResponse(inserted!, 201);
  });
