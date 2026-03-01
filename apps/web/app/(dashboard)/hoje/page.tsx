"use client";

import { useState } from "react";
import { useActionsByDueRange } from "@/hooks/use-actions";
import { ActionCard } from "@/components/action-card";
import { LoadingSpinner, EmptyState } from "@/components/ui/loading";

const TABS = [
  { id: "hoje" as const, label: "Hoje" },
  { id: "atrasados" as const, label: "Atrasados" },
  { id: "semana" as const, label: "Semana" },
];

export default function HojePage() {
  const [tab, setTab] = useState<"hoje" | "atrasados" | "semana">("hoje");
  const { data, isLoading, error } = useActionsByDueRange(tab);

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        Erro ao carregar ações. Tente novamente.
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900">Inbox do dia</h1>
      <p className="mt-1 text-sm text-gray-500">
        O que fazer hoje, atrasado e na semana
      </p>

      <div className="mt-4 flex gap-2 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-3 py-2 text-sm font-medium ${
              tab === t.id
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : !data?.data?.length ? (
          <EmptyState
            title="Nenhuma ação"
            description={`Não há ações ${tab === "hoje" ? "para hoje" : tab === "atrasados" ? "atrasadas" : "esta semana"}.`}
          />
        ) : (
          data.data.map((action) => (
            <ActionCard key={action.id} action={action} />
          ))
        )}
      </div>
    </div>
  );
}
