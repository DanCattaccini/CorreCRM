import { NextRequest } from "next/server";
import { eq, and, ilike, or, sql, desc } from "drizzle-orm";
import { withAuth, jsonResponse, parseSearchParams } from "@/lib/api-utils";
import { db } from "@correcrm/db";
import { contacts } from "@correcrm/db";
import { createContactSchema } from "@correcrm/shared";

export const GET = (req: NextRequest) =>
  withAuth(async (workspaceId) => {
    const { searchParams } = new URL(req.url);
    const { page, pageSize, search } = parseSearchParams(searchParams);
    const offset = (page - 1) * pageSize;

    const where = eq(contacts.workspaceId, workspaceId);
    const withSearch = search
      ? and(
          where,
          or(
            ilike(contacts.name, `%${search}%`),
            ilike(contacts.phone, `%${search}%`)
          )!
        )!
      : where;

    const [rows, countResult] = await Promise.all([
      db
        .select()
        .from(contacts)
        .where(withSearch)
        .orderBy(desc(contacts.updatedAt))
        .limit(pageSize)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(contacts)
        .where(withSearch),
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
    const parsed = createContactSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        400
      );
    }
    const [inserted] = await db
      .insert(contacts)
      .values({
        workspaceId,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email ?? null,
        tags: parsed.data.tags ?? [],
        notes: parsed.data.notes ?? "",
      })
      .returning();
    return jsonResponse(inserted!, 201);
  });
