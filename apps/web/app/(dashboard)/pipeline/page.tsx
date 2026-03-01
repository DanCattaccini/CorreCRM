"use client";

import { useState } from "react";
import { useOpportunities } from "@/hooks/use-opportunities";
import { OpportunityCard } from "@/components/opportunity-card";
import { LoadingSpinner, EmptyState } from "@/components/ui/loading";
import { STAGE_LABELS } from "@correcrm/shared";
import type { OpportunityStage } from "@correcrm/shared";
import { formatBRL } from "@correcrm/shared";

const STAGES: OpportunityStage[] = ["NEW", "TALKING", "PROPOSAL", "WON", "LOST"];

export default function PipelinePage() {
  const { data, isLoading, error } = useOpportunities({ pageSize: 200 });

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        Erro ao carregar pipeline.
      </div>
    );
  }

  const byStage = (stage: OpportunityStage) =>
    (data?.data ?? []).filter((o) => o.stage === stage);
  const sumCents = (stage: OpportunityStage) =>
    byStage(stage).reduce((s, o) => s + (o.valueEstimatedCents ?? 0), 0);

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900">Pipeline</h1>
      <p className="mt-1 text-sm text-gray-500">
        Oportunidades por estágio
      </p>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="mt-4 space-y-6">
          {STAGES.map((stage) => {
            const list = byStage(stage);
            const total = sumCents(stage);
            return (
              <section key={stage}>
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <h2 className="font-medium text-gray-800">
                    {STAGE_LABELS[stage]} ({list.length})
                  </h2>
                  {total > 0 && (
                    <span className="text-sm font-medium text-gray-600">
                      {formatBRL(total)}
                    </span>
                  )}
                </div>
                <div className="mt-2 space-y-2">
                  {list.length === 0 ? (
                    <p className="py-4 text-sm text-gray-500">Nenhuma oportunidade</p>
                  ) : (
                    list.map((opp) => (
                      <OpportunityCard key={opp.id} opportunity={opp} />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
