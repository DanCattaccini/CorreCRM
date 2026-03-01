import Link from "next/link";
import { StageBadge } from "@/components/stage-badge";
import { SourceBadge } from "@/components/source-badge";
import { formatBRL } from "@correcrm/shared";
import type { Opportunity } from "@correcrm/shared";

type OppWithContact = Opportunity & { contact?: { name: string } | null };

export function OpportunityCard({ opportunity }: { opportunity: OppWithContact }) {
  return (
    <Link href={`/oportunidades/${opportunity.id}`}>
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:border-gray-300 hover:bg-gray-50">
        <div className="flex flex-wrap items-center gap-2">
          <StageBadge stage={opportunity.stage} />
          <SourceBadge source={opportunity.source} />
        </div>
        <p className="mt-2 font-medium text-gray-900">{opportunity.title}</p>
        <p className="text-sm text-gray-500">
          {opportunity.contact?.name ?? "—"}
        </p>
        {opportunity.valueEstimatedCents != null && (
          <p className="mt-1 text-sm font-medium text-gray-700">
            {formatBRL(opportunity.valueEstimatedCents)}
          </p>
        )}
      </div>
    </Link>
  );
}
