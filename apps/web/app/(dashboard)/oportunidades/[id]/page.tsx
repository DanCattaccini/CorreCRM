"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useOpportunity, useUpdateOpportunity } from "@/hooks/use-opportunities";
import { useActionsByOpportunity, useCreateAction, useMarkActionDone } from "@/hooks/use-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StageBadge } from "@/components/stage-badge";
import { SourceBadge } from "@/components/source-badge";
import { LoadingSpinner } from "@/components/ui/loading";
import { buildWhatsAppLink, formatBRL, STAGE_LABELS, ACTION_TYPE_LABELS } from "@correcrm/shared";
import type { OpportunityStage } from "@correcrm/shared";
import type { ActionType } from "@correcrm/shared";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const STAGE_OPTIONS = [
  { value: "NEW", label: "Novo" },
  { value: "TALKING", label: "Conversando" },
  { value: "PROPOSAL", label: "Proposta" },
  { value: "WON", label: "Ganho" },
  { value: "LOST", label: "Perdido" },
];

const ACTION_TYPE_OPTIONS: { value: ActionType; label: string }[] = [
  { value: "FOLLOW_UP", label: ACTION_TYPE_LABELS.FOLLOW_UP },
  { value: "SEND_PROPOSAL", label: ACTION_TYPE_LABELS.SEND_PROPOSAL },
  { value: "COLLECT_PAYMENT", label: ACTION_TYPE_LABELS.COLLECT_PAYMENT },
  { value: "SCHEDULE_CALL", label: ACTION_TYPE_LABELS.SCHEDULE_CALL },
  { value: "OTHER", label: ACTION_TYPE_LABELS.OTHER },
];

function MarkDoneButton({ actionId }: { actionId: string }) {
  const markDone = useMarkActionDone(actionId);
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => markDone.mutate()}
      disabled={markDone.isPending}
    >
      Concluir
    </Button>
  );
}

export default function OpportunityDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: opp, isLoading, error } = useOpportunity(id);
  const { data: actionsData } = useActionsByOpportunity(id);
  const updateOpp = useUpdateOpportunity(id);
  const createAction = useCreateAction();
  const [stage, setStage] = useState<OpportunityStage | "">("");
  const [showAddAction, setShowAddAction] = useState(false);
  const [newDue, setNewDue] = useState("");
  const [newType, setNewType] = useState<ActionType>("FOLLOW_UP");
  const [newDesc, setNewDesc] = useState("");

  const actions = actionsData?.data ?? [];

  const handleStageChange = (value: string) => {
    const s = value as OpportunityStage;
    setStage(s);
    updateOpp.mutate({ stage: s });
  };

  const handleAddAction = () => {
    const dueAt = newDue ? new Date(newDue) : new Date();
    createAction.mutate(
      {
        opportunityId: id,
        dueAt: dueAt.toISOString(),
        type: newType,
        description: newDesc,
        status: "OPEN",
      },
      {
        onSuccess: () => {
          setShowAddAction(false);
          setNewDue("");
          setNewDesc("");
        },
      }
    );
  };

  if (error || (!isLoading && !opp)) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        Oportunidade não encontrada.
      </div>
    );
  }

  if (isLoading || !opp) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  const contact = opp.contact;
  const phone = contact?.phone;
  const whatsappUrl = phone ? buildWhatsAppLink(phone) : null;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StageBadge stage={opp.stage} />
            <SourceBadge source={opp.source} />
          </div>
          <h1 className="mt-2 text-xl font-semibold text-gray-900">{opp.title}</h1>
          {contact && (
            <Link
              href={`/contatos/${opp.contactId}`}
              className="text-sm text-blue-600 hover:underline"
            >
              {contact.name}
            </Link>
          )}
          {opp.valueEstimatedCents != null && (
            <p className="mt-1 font-medium text-gray-700">
              {formatBRL(opp.valueEstimatedCents)}
            </p>
          )}
        </div>
        {whatsappUrl && (
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <Button>Abrir WhatsApp</Button>
          </a>
        )}
      </div>

      <div className="mt-4">
        <label className="text-sm font-medium text-gray-700">Estágio</label>
        <Select
          options={STAGE_OPTIONS}
          value={stage || opp.stage}
          onChange={(e) => handleStageChange(e.target.value)}
        />
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-gray-900">Próximas ações</h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowAddAction(!showAddAction)}
          >
            {showAddAction ? "Cancelar" : "Adicionar ação"}
          </Button>
        </div>

        {showAddAction && (
          <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <Input
              label="Data/hora"
              type="datetime-local"
              value={newDue}
              onChange={(e) => setNewDue(e.target.value)}
            />
            <Select
              label="Tipo"
              options={ACTION_TYPE_OPTIONS}
              value={newType}
              onChange={(e) => setNewType(e.target.value as ActionType)}
            />
            <Input
              label="Descrição"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
            <Button className="mt-2" onClick={handleAddAction} disabled={createAction.isPending}>
              Salvar
            </Button>
          </div>
        )}

        <ul className="mt-3 space-y-2">
          {actions.length === 0 ? (
            <p className="text-sm text-gray-500">Nenhuma ação</p>
          ) : (
            actions.map((action) => (
              <li
                key={action.id}
                className="flex flex-wrap items-center justify-between rounded border border-gray-200 bg-white p-3"
              >
                <div>
                  <span className="text-sm font-medium">
                    {ACTION_TYPE_LABELS[action.type as ActionType]}
                  </span>
                  <span className="ml-2 text-sm text-gray-500">
                    {format(new Date(action.dueAt), "d MMM yyyy, HH:mm", { locale: ptBR })}
                  </span>
                  {action.description && (
                    <p className="text-sm text-gray-600">{action.description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {action.status === "OPEN" && (
                    <MarkDoneButton actionId={action.id} />
                  )}
                  {action.status === "DONE" && (
                    <span className="text-sm text-green-600">Concluído</span>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
