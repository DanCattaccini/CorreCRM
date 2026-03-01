import "dotenv/config";
import { db } from "./client.js";
import {
  workspaces,
  contacts,
  opportunities,
  nextActions,
  templates,
} from "./schema.js";

async function seed() {
  const [workspace] = await db
    .insert(workspaces)
    .values({
      ownerUserId: "seed-user-1",
      name: "Workspace Demo",
    })
    .returning();

  if (!workspace) throw new Error("Failed to create workspace");

  const contactValues = [
    { workspaceId: workspace.id, name: "Maria Silva", phone: "11987654321", email: "maria@email.com", notes: "Interessada em design" },
    { workspaceId: workspace.id, name: "João Santos", phone: "21976543210", email: null, notes: "WhatsApp" },
    { workspaceId: workspace.id, name: "Ana Costa", phone: "31965432109", email: "ana.costa@empresa.com", notes: "" },
    { workspaceId: workspace.id, name: "Pedro Oliveira", phone: "41955321098", notes: "Proposta enviada" },
    { workspaceId: workspace.id, name: "Carla Mendes", phone: "51945210987", email: "carla@freela.com", notes: "Aguardando retorno" },
  ];

  const insertedContacts = await db
    .insert(contacts)
    .values(contactValues)
    .returning();

  const [c1, c2, c3, c4, c5] = insertedContacts;

  const oppValues = [
    { workspaceId: workspace.id, contactId: c1.id, stage: "TALKING" as const, title: "Site institucional", valueEstimatedCents: 500000, source: "WHATSAPP" as const },
    { workspaceId: workspace.id, contactId: c2.id, stage: "PROPOSAL" as const, title: "App mobile", valueEstimatedCents: 1200000, source: "INSTAGRAM" as const },
    { workspaceId: workspace.id, contactId: c3.id, stage: "NEW" as const, title: "Consultoria UX", valueEstimatedCents: 80000, source: "EMAIL" as const },
    { workspaceId: workspace.id, contactId: c4.id, stage: "WON" as const, title: "Landing page", valueEstimatedCents: 250000, source: "WHATSAPP" as const },
    { workspaceId: workspace.id, contactId: c5.id, stage: "TALKING" as const, title: "Redes sociais", valueEstimatedCents: 300000, source: "OTHER" as const },
    { workspaceId: workspace.id, contactId: c1.id, stage: "LOST" as const, title: "Logo antigo", valueEstimatedCents: 50000, source: "EMAIL" as const },
    { workspaceId: workspace.id, contactId: c2.id, stage: "NEW" as const, title: "Manutenção site", valueEstimatedCents: null, source: "WHATSAPP" as const },
    { workspaceId: workspace.id, contactId: c4.id, stage: "PROPOSAL" as const, title: "E-commerce", valueEstimatedCents: 600000, source: "WHATSAPP" as const },
  ];

  const insertedOpps = await db.insert(opportunities).values(oppValues).returning();

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const actionValues = [
    { workspaceId: workspace.id, opportunityId: insertedOpps[0].id, dueAt: today, type: "FOLLOW_UP" as const, description: "Enviar referências de portfólio", status: "OPEN" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[1].id, dueAt: today, type: "SEND_PROPOSAL" as const, description: "Proposta comercial app", status: "OPEN" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[2].id, dueAt: tomorrow, type: "SCHEDULE_CALL" as const, description: "Alinhar escopo", status: "OPEN" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[3].id, dueAt: yesterday, type: "COLLECT_PAYMENT" as const, description: "Cobrar 50% adiantado", status: "DONE" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[4].id, dueAt: nextWeek, type: "FOLLOW_UP" as const, description: "Enviar conteúdo piloto", status: "OPEN" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[0].id, dueAt: yesterday, type: "OTHER" as const, description: "Primeiro contato", status: "DONE" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[7].id, dueAt: tomorrow, type: "SEND_PROPOSAL" as const, description: "Proposta e-commerce", status: "OPEN" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[1].id, dueAt: today, type: "FOLLOW_UP" as const, description: "Ligar para dúvidas", status: "OPEN" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[5].id, dueAt: nextWeek, type: "OTHER" as const, description: "Arquivar", status: "DONE" as const },
    { workspaceId: workspace.id, opportunityId: insertedOpps[6].id, dueAt: tomorrow, type: "FOLLOW_UP" as const, description: "Enviar orçamento manutenção", status: "OPEN" as const },
  ];

  await db.insert(nextActions).values(actionValues);

  const templateValues = [
    { workspaceId: workspace.id, type: "MESSAGE" as const, title: "Follow-up inicial", content: "Oi {NOME}, tudo bem? Segue o material que comentei. Qualquer dúvida estou à disposição!", placeholders: ["NOME"] },
    { workspaceId: workspace.id, type: "MESSAGE" as const, title: "Lembrete proposta", content: "Olá {NOME}, passando para saber se teve chance de analisar a proposta de {SERVICO}. Posso tirar alguma dúvida?", placeholders: ["NOME", "SERVICO"] },
    { workspaceId: workspace.id, type: "PROPOSAL" as const, title: "Proposta padrão", content: "# Proposta - {SERVICO}\n\nValor: R$ {VALOR}\n\nEntrega em até 15 dias.\n\nAtenciosamente.", placeholders: ["SERVICO", "VALOR"] },
  ];

  await db.insert(templates).values(templateValues);

  console.log("Seed completed: workspace, 5 contacts, 8 opportunities, 10 actions, 3 templates.");
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
