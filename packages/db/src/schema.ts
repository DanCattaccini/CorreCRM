import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  jsonb,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";

export const opportunityStageEnum = pgEnum("opportunity_stage", [
  "NEW",
  "TALKING",
  "PROPOSAL",
  "WON",
  "LOST",
]);
export const sourceEnum = pgEnum("source", [
  "WHATSAPP",
  "INSTAGRAM",
  "EMAIL",
  "OTHER",
]);
export const actionTypeEnum = pgEnum("action_type", [
  "FOLLOW_UP",
  "SEND_PROPOSAL",
  "COLLECT_PAYMENT",
  "SCHEDULE_CALL",
  "OTHER",
]);
export const actionStatusEnum = pgEnum("action_status", ["OPEN", "DONE"]);
export const templateTypeEnum = pgEnum("template_type", [
  "MESSAGE",
  "PROPOSAL",
]);

export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerUserId: text("owner_user_id").notNull().unique(),
  name: text("name").notNull().default("Meu Workspace"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const contacts = pgTable(
  "contacts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    tags: text("tags").array().default([]),
    notes: text("notes").default(""),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("contacts_workspace_id_idx").on(t.workspaceId),
    index("contacts_workspace_name_idx").on(t.workspaceId, t.name),
    index("contacts_workspace_phone_idx").on(t.workspaceId, t.phone),
  ]
);

export const opportunities = pgTable(
  "opportunities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    contactId: uuid("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    stage: opportunityStageEnum("stage").notNull().default("NEW"),
    title: text("title").notNull(),
    valueEstimatedCents: integer("value_estimated_cents"),
    currency: text("currency").notNull().default("BRL"),
    source: sourceEnum("source").notNull().default("OTHER"),
    lastInteractionAt: timestamp("last_interaction_at", {
      withTimezone: true,
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("opportunities_workspace_id_idx").on(t.workspaceId),
    index("opportunities_workspace_stage_idx").on(t.workspaceId, t.stage),
    index("opportunities_contact_id_idx").on(t.contactId),
  ]
);

export const nextActions = pgTable(
  "next_actions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    opportunityId: uuid("opportunity_id")
      .notNull()
      .references(() => opportunities.id, { onDelete: "cascade" }),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    type: actionTypeEnum("type").notNull().default("OTHER"),
    description: text("description").default(""),
    status: actionStatusEnum("status").notNull().default("OPEN"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("next_actions_workspace_id_idx").on(t.workspaceId),
    index("next_actions_opportunity_id_idx").on(t.opportunityId),
    index("next_actions_due_status_idx").on(t.dueAt, t.status),
  ]
);

export const templates = pgTable(
  "templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    type: templateTypeEnum("type").notNull(),
    title: text("title").notNull(),
    content: text("content").notNull().default(""),
    placeholders: jsonb("placeholders").$type<string[]>().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("templates_workspace_id_idx").on(t.workspaceId)],
);

export type Workspace = typeof workspaces.$inferSelect;
export type NewWorkspace = typeof workspaces.$inferInsert;
export type Contact = typeof contacts.$inferSelect;
export type NewContact = typeof contacts.$inferInsert;
export type Opportunity = typeof opportunities.$inferSelect;
export type NewOpportunity = typeof opportunities.$inferInsert;
export type NextAction = typeof nextActions.$inferSelect;
export type NewNextAction = typeof nextActions.$inferInsert;
export type Template = typeof templates.$inferSelect;
export type NewTemplate = typeof templates.$inferInsert;
