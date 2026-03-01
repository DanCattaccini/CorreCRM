import { Badge } from "@/components/ui/badge";
import { STAGE_LABELS, STAGE_COLORS } from "@correcrm/shared";
import type { OpportunityStage } from "@correcrm/shared";

export function StageBadge({ stage }: { stage: OpportunityStage }) {
  return (
    <Badge className={STAGE_COLORS[stage]}>
      {STAGE_LABELS[stage]}
    </Badge>
  );
}
