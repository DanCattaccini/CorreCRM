import { useOpportunities } from "@/hooks/use-opportunities";
import { OpportunityCard } from "@/components/OpportunityCard";
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { STAGE_LABELS } from "@correcrm/shared";
import type { OpportunityStage } from "@correcrm/shared";
import { formatBRL } from "@correcrm/shared";
import type { Opportunity } from "@correcrm/shared";

const STAGES: OpportunityStage[] = ["NEW", "TALKING", "PROPOSAL", "WON", "LOST"];

export default function PipelineScreen() {
  const { data, isLoading, error } = useOpportunities({ pageSize: 200 });

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>Erro ao carregar pipeline.</Text>
      </View>
    );
  }

  const byStage = (stage: OpportunityStage) =>
    (data?.data ?? []).filter((o) => o.stage === stage);
  const sections = STAGES.map((stage) => ({
    title: `${STAGE_LABELS[stage]} (${byStage(stage).length})`,
    data: byStage(stage),
    stage,
  }));

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <OpportunityCard opportunity={item} />}
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>
      )}
      contentContainerStyle={styles.list}
      stickySectionHeadersEnabled={false}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 12, paddingBottom: 24 },
  sectionHeader: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: "#374151" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  error: { color: "#b91c1c" },
});
