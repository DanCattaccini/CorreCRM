import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { withAuth } from "@/lib/api-utils";
import { toCsv } from "@/lib/csv";
import { db } from "@correcrm/db";
import { contacts, opportunities, nextActions } from "@correcrm/db";

export const GET = () =>
  withAuth(async (workspaceId) => {
    const [contactsRows, opportunitiesRows, actionsRows] = await Promise.all([
      db
        .select()
        .from(contacts)
        .where(eq(contacts.workspaceId, workspaceId))
        .orderBy(contacts.name),
      db
        .select()
        .from(opportunities)
        .where(eq(opportunities.workspaceId, workspaceId))
        .orderBy(opportunities.updatedAt),
      db
        .select()
        .from(nextActions)
        .where(eq(nextActions.workspaceId, workspaceId))
        .orderBy(nextActions.dueAt),
    ]);

    const contactsCsv = toCsv(
      ["id", "name", "phone", "email", "notes", "created_at"],
      contactsRows.map((c) => [
        c.id,
        c.name,
        c.phone,
        c.email ?? "",
        c.notes ?? "",
        c.createdAt,
      ])
    );
    const opportunitiesCsv = toCsv(
      [
        "id",
        "contact_id",
        "stage",
        "title",
        "value_estimated_cents",
        "source",
        "created_at",
      ],
      opportunitiesRows.map((o) => [
        o.id,
        o.contactId,
        o.stage,
        o.title,
        o.valueEstimatedCents ?? "",
        o.source,
        o.createdAt,
      ])
    );
    const actionsCsv = toCsv(
      ["id", "opportunity_id", "due_at", "type", "description", "status", "created_at"],
      actionsRows.map((a) => [
        a.id,
        a.opportunityId,
        a.dueAt,
        a.type,
        a.description ?? "",
        a.status,
        a.createdAt,
      ])
    );

    const combined =
      "=== CONTATOS ===\n" +
      contactsCsv +
      "\n\n=== OPORTUNIDADES ===\n" +
      opportunitiesCsv +
      "\n\n=== AÇÕES ===\n" +
      actionsCsv;

    return new NextResponse(combined, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="correcrm-export-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  });
