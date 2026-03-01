import { useState } from "react";
import { useActionsByDueRange } from "@/hooks/use-actions";
import { ActionCard } from "@/components/ActionCard";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

const TABS = [
  { id: "hoje" as const, label: "Hoje" },
  { id: "atrasados" as const, label: "Atrasados" },
  { id: "semana" as const, label: "Semana" },
];

export default function HojeScreen() {
  const [tab, setTab] = useState<"hoje" | "atrasados" | "semana">("hoje");
  const { data, isLoading, error } = useActionsByDueRange(tab);

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>Erro ao carregar ações.</Text>
      </View>
    );
  }

  const list = data?.data ?? [];

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && styles.tabActive]}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : list.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.empty}>Nenhuma ação</Text>
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ActionCard action={item} />}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  tabs: { flexDirection: "row", padding: 8, gap: 8, backgroundColor: "#fff" },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  tabActive: { backgroundColor: "#dbeafe" },
  tabText: { fontSize: 14, color: "#6b7280" },
  tabTextActive: { color: "#2563eb", fontWeight: "600" },
  list: { padding: 12, paddingBottom: 24 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  error: { color: "#b91c1c" },
  empty: { color: "#6b7280", fontSize: 14 },
});
