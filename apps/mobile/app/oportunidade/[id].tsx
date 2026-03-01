import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Linking,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useOpportunity, useUpdateOpportunity } from "@/hooks/use-opportunities";
import { useActionsByOpportunity, useCreateAction, useMarkActionDone } from "@/hooks/use-actions";
import { Button } from "@/components/Button";
import { StageBadge } from "@/components/StageBadge";
import { buildWhatsAppLink, formatBRL, ACTION_TYPE_LABELS, STAGE_LABELS } from "@correcrm/shared";
import type { ActionType } from "@correcrm/shared";
import type { OpportunityStage } from "@correcrm/shared";

function MarkDoneButton({ actionId }: { actionId: string }) {
  const markDone = useMarkActionDone(actionId);
  return (
    <Button
      title="Concluir"
      onPress={() => markDone.mutate()}
      variant="secondary"
      loading={markDone.isPending}
    />
  );
}

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: opp, isLoading, error } = useOpportunity(id ?? null);
  const { data: actionsData } = useActionsByOpportunity(id ?? null);
  const updateOpp = useUpdateOpportunity(id ?? "");
  const createAction = useCreateAction();
  const [stage, setStage] = useState("");
  const actions = actionsData?.data ?? [];

  const handleStageChange = (newStage: "NEW" | "TALKING" | "PROPOSAL" | "WON" | "LOST") => {
    setStage(newStage);
    updateOpp.mutate({ stage: newStage });
  };

  if (error || (!isLoading && !opp)) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>Oportunidade não encontrada.</Text>
      </View>
    );
  }

  if (isLoading || !opp) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const contact = opp.contact;
  const phone = contact?.phone;
  const whatsappUrl = phone ? buildWhatsAppLink(phone) : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <StageBadge stage={opp.stage} />
        <Text style={styles.title}>{opp.title}</Text>
        {contact && (
          <Text style={styles.contact}>{contact.name}</Text>
        )}
        {opp.valueEstimatedCents != null && (
          <Text style={styles.value}>{formatBRL(opp.valueEstimatedCents)}</Text>
        )}
      </View>
      {whatsappUrl && (
        <Button
          title="Abrir WhatsApp"
          onPress={() => Linking.openURL(whatsappUrl)}
        />
      )}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estágio</Text>
        <View style={styles.stageRow}>
          {(["NEW", "TALKING", "PROPOSAL", "WON", "LOST"] as const).map((s) => (
            <Button
              key={s}
              title={STAGE_LABELS[s]}
              variant={opp.stage === s ? "primary" : "secondary"}
              onPress={() => handleStageChange(s)}
            />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Próximas ações</Text>
        {actions.length === 0 ? (
          <Text style={styles.empty}>Nenhuma ação</Text>
        ) : (
          actions.map((action) => (
            <View key={action.id} style={styles.actionRow}>
              <View>
                <Text style={styles.actionType}>
                  {ACTION_TYPE_LABELS[action.type as ActionType]}
                </Text>
                <Text style={styles.actionDate}>
                  {new Date(action.dueAt).toLocaleString("pt-BR")}
                </Text>
              </View>
              {action.status === "OPEN" && <MarkDoneButton actionId={action.id} />}
              {action.status === "DONE" && (
                <Text style={styles.done}>Concluído</Text>
              )}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, paddingBottom: 32 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  error: { color: "#b91c1c" },
  header: { marginBottom: 16 },
  title: { fontSize: 20, fontWeight: "700", color: "#111", marginTop: 8 },
  contact: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  value: { fontSize: 16, fontWeight: "600", color: "#374151", marginTop: 4 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: "#374151", marginBottom: 12 },
  stageRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  actionType: { fontSize: 14, fontWeight: "600", color: "#111" },
  actionDate: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  done: { fontSize: 14, color: "#059669" },
  empty: { fontSize: 14, color: "#9ca3af" },
});
