import { Badge } from "@/components/ui/badge";
import { SOURCE_LABELS } from "@correcrm/shared";
import type { Source } from "@correcrm/shared";

export function SourceBadge({ source }: { source: Source }) {
  return (
    <Badge className="bg-gray-100 text-gray-700">
      {SOURCE_LABELS[source]}
    </Badge>
  );
}
