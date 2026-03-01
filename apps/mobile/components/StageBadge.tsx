import { View, Text, StyleSheet } from "react-native";
import { STAGE_LABELS } from "@correcrm/shared";
import type { OpportunityStage } from "@correcrm/shared";

const colors: Record<OpportunityStage, string> = {
  NEW: "#e2e8f0",
  TALKING: "#dbeafe",
  PROPOSAL: "#fef3c7",
  WON: "#d1fae5",
  LOST: "#fee2e2",
};

export function StageBadge({ stage }: { stage: OpportunityStage }) {
  return (
    <View style={[styles.badge, { backgroundColor: colors[stage] }]}>
      <Text style={styles.text}>{STAGE_LABELS[stage]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  text: { fontSize: 12, fontWeight: "500", color: "#1f2937" },
});
