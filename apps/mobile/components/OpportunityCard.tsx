import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { StageBadge } from "./StageBadge";
import { formatBRL } from "@correcrm/shared";
import { SOURCE_LABELS } from "@correcrm/shared";
import type { Opportunity } from "@correcrm/shared";
import type { Source } from "@correcrm/shared";

type Opp = Opportunity & { contact?: { name: string } | null };

export function OpportunityCard({ opportunity }: { opportunity: Opp }) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/oportunidade/${opportunity.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.badges}>
        <StageBadge stage={opportunity.stage} />
        <Text style={styles.source}>{SOURCE_LABELS[opportunity.source as Source]}</Text>
      </View>
      <Text style={styles.title}>{opportunity.title}</Text>
      <Text style={styles.contact}>{opportunity.contact?.name ?? "—"}</Text>
      {opportunity.valueEstimatedCents != null && (
        <Text style={styles.value}>{formatBRL(opportunity.valueEstimatedCents)}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  badges: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  source: { fontSize: 12, color: "#6b7280" },
  title: { fontSize: 16, fontWeight: "600", color: "#111" },
  contact: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  value: { fontSize: 14, fontWeight: "600", color: "#374151", marginTop: 4 },
});
