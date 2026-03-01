import { View, Text, Linking, StyleSheet, TouchableOpacity } from "react-native";
import { Button } from "./Button";
import { buildWhatsAppLink } from "@correcrm/shared";
import { ACTION_TYPE_LABELS } from "@correcrm/shared";
import type { ActionType } from "@correcrm/shared";
import { useMarkActionDone } from "@/hooks/use-actions";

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

export function ActionCard({ action }: { action: ActionWithOpp }) {
  const markDone = useMarkActionDone(action.id);
  const phone = action.opportunity?.contact?.phone;
  const whatsappUrl = phone ? buildWhatsAppLink(phone) : null;

  const openWhatsApp = () => {
    if (whatsappUrl) Linking.openURL(whatsappUrl);
  };

  const formatDate = (s: string) => {
    const d = new Date(s);
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{action.opportunity?.title ?? "—"}</Text>
      <Text style={styles.subtitle}>{action.opportunity?.contact?.name ?? "—"}</Text>
      <View style={styles.row}>
        <Text style={styles.badge}>{ACTION_TYPE_LABELS[action.type]}</Text>
        <Text style={styles.date}>{formatDate(action.dueAt)}</Text>
      </View>
      {action.description ? (
        <Text style={styles.desc}>{action.description}</Text>
      ) : null}
      <View style={styles.actions}>
        {whatsappUrl && (
          <Button title="Abrir WhatsApp" onPress={openWhatsApp} variant="primary" />
        )}
        {action.status === "OPEN" && (
          <Button
            title="Concluir"
            onPress={() => markDone.mutate()}
            variant="secondary"
            loading={markDone.isPending}
          />
        )}
      </View>
    </View>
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
  title: { fontSize: 16, fontWeight: "600", color: "#111" },
  subtitle: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  badge: { fontSize: 12, color: "#2563eb", fontWeight: "500" },
  date: { fontSize: 12, color: "#9ca3af" },
  desc: { fontSize: 14, color: "#4b5563", marginTop: 8 },
  actions: { flexDirection: "row", gap: 8, marginTop: 12 },
});
