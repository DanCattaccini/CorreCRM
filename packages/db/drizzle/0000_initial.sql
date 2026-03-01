-- Enums
CREATE TYPE "opportunity_stage" AS ENUM('NEW', 'TALKING', 'PROPOSAL', 'WON', 'LOST');
CREATE TYPE "source" AS ENUM('WHATSAPP', 'INSTAGRAM', 'EMAIL', 'OTHER');
CREATE TYPE "action_type" AS ENUM('FOLLOW_UP', 'SEND_PROPOSAL', 'COLLECT_PAYMENT', 'SCHEDULE_CALL', 'OTHER');
CREATE TYPE "action_status" AS ENUM('OPEN', 'DONE');
CREATE TYPE "template_type" AS ENUM('MESSAGE', 'PROPOSAL');

-- Tables
CREATE TABLE IF NOT EXISTS "workspaces" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner_user_id" text NOT NULL UNIQUE,
  "name" text DEFAULT 'Meu Workspace' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "contacts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "phone" text NOT NULL,
  "email" text,
  "tags" text[] DEFAULT ARRAY[]::text[],
  "notes" text DEFAULT '',
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "opportunities" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE CASCADE,
  "contact_id" uuid NOT NULL REFERENCES "contacts"("id") ON DELETE CASCADE,
  "stage" "opportunity_stage" DEFAULT 'NEW' NOT NULL,
  "title" text NOT NULL,
  "value_estimated_cents" integer,
  "currency" text DEFAULT 'BRL' NOT NULL,
  "source" "source" DEFAULT 'OTHER' NOT NULL,
  "last_interaction_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "next_actions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE CASCADE,
  "opportunity_id" uuid NOT NULL REFERENCES "opportunities"("id") ON DELETE CASCADE,
  "due_at" timestamp with time zone NOT NULL,
  "type" "action_type" DEFAULT 'OTHER' NOT NULL,
  "description" text DEFAULT '',
  "status" "action_status" DEFAULT 'OPEN' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "templates" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE CASCADE,
  "type" "template_type" NOT NULL,
  "title" text NOT NULL,
  "content" text DEFAULT '' NOT NULL,
  "placeholders" jsonb DEFAULT '[]'::jsonb,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS "contacts_workspace_id_idx" ON "contacts" ("workspace_id");
CREATE INDEX IF NOT EXISTS "contacts_workspace_name_idx" ON "contacts" ("workspace_id", "name");
CREATE INDEX IF NOT EXISTS "contacts_workspace_phone_idx" ON "contacts" ("workspace_id", "phone");
CREATE INDEX IF NOT EXISTS "opportunities_workspace_id_idx" ON "opportunities" ("workspace_id");
CREATE INDEX IF NOT EXISTS "opportunities_workspace_stage_idx" ON "opportunities" ("workspace_id", "stage");
CREATE INDEX IF NOT EXISTS "opportunities_contact_id_idx" ON "opportunities" ("contact_id");
CREATE INDEX IF NOT EXISTS "next_actions_workspace_id_idx" ON "next_actions" ("workspace_id");
CREATE INDEX IF NOT EXISTS "next_actions_opportunity_id_idx" ON "next_actions" ("opportunity_id");
CREATE INDEX IF NOT EXISTS "next_actions_due_status_idx" ON "next_actions" ("due_at", "status");
CREATE INDEX IF NOT EXISTS "templates_workspace_id_idx" ON "templates" ("workspace_id");
