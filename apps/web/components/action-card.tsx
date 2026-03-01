"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { buildWhatsAppLink } from "@correcrm/shared";
import { ACTION_TYPE_LABELS } from "@correcrm/shared";
import type { ActionType } from "@correcrm/shared";
import { useMarkActionDone } from "@/hooks/use-actions";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

type ActionWithOpp = {
  id: string;
  dueAt: string;
  type: ActionType;
  description: string;
  status: string;
  opportunityId: string;
  opportunity?: {
    title: string;
    contact?: { name: string; phone: string } | null;
  };
};

export function ActionCard({
  action,
  messageToCopy,
  onReschedule,
}: {
  action: ActionWithOpp;
  messageToCopy?: string;
  onReschedule?: (id: string) => void;
}) {
  const markDone = useMarkActionDone(action.id);
  const contactName = action.opportunity?.contact?.name ?? "—";
  const phone = action.opportunity?.contact?.phone;
  const whatsappUrl = phone ? buildWhatsAppLink(phone, messageToCopy) : null;

  const handleCopy = () => {
    if (messageToCopy && typeof navigator !== "undefined") {
      navigator.clipboard.writeText(messageToCopy);
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-gray-900">{action.opportunity?.title ?? "—"}</p>
          <p className="text-sm text-gray-500">{contactName}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge className="bg-blue-50 text-blue-800">
              {ACTION_TYPE_LABELS[action.type as ActionType]}
            </Badge>
            <span className="text-sm text-gray-500">
              {format(new Date(action.dueAt), "d MMM, HH:mm", { locale: ptBR })}
            </span>
          </div>
          {action.description && (
            <p className="mt-1 text-sm text-gray-600">{action.description}</p>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block"
          >
            <Button variant="primary" size="sm">
              Abrir WhatsApp
            </Button>
          </a>
        )}
        {messageToCopy && (
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            Copiar mensagem
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => markDone.mutate()}
          disabled={markDone.isPending}
        >
          Concluir
        </Button>
        {onReschedule && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onReschedule(action.id)}
          >
            Reagendar
          </Button>
        )}
        <Link href={`/oportunidades/${action.opportunityId}`}>
          <Button variant="ghost" size="sm">
            Ver oportunidade
          </Button>
        </Link>
      </div>
    </div>
  );
}
