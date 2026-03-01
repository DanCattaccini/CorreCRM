import { View, Text, StyleSheet, Linking } from "react-native";
import { useAuth } from "@clerk/clerk-expo";
import { Button } from "@/components/Button";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

export default function ConfigScreen() {
  const { signOut } = useAuth();

  const handleExport = () => {
    Linking.openURL(`${API_URL}/api/export`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Configurações</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Conta</Text>
        <Button title="Sair" onPress={() => signOut()} variant="secondary" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Plano</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Free</Text>
        </View>
        <Text style={styles.hint}>Em breve: Pro e Plus</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Exportar dados</Text>
        <Text style={styles.hint}>Baixe contatos, oportunidades e ações em CSV.</Text>
        <Button
          title="Exportar CSV"
          onPress={handleExport}
          variant="secondary"
          style={styles.exportBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb", padding: 16 },
  title: { fontSize: 20, fontWeight: "700", color: "#111", marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: "#374151", marginBottom: 8 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#d1fae5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: { fontSize: 14, fontWeight: "600", color: "#065f46" },
  hint: { fontSize: 14, color: "#6b7280", marginTop: 8 },
  exportBtn: { marginTop: 12 },
});
