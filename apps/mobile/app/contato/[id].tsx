import { useLocalSearchParams, useRouter } from "expo-router";
import { View, Text, StyleSheet, Linking, ActivityIndicator } from "react-native";
import { useContact } from "@/hooks/use-contacts";
import { useOpportunities } from "@/hooks/use-opportunities";
import { Button } from "@/components/Button";
import { buildWhatsAppLink, formatPhoneBR } from "@correcrm/shared";

export default function ContactDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: contact, isLoading, error } = useContact(id ?? null);
  const { data: oppsData } = useOpportunities({ pageSize: 50 });
  const opportunities = (oppsData?.data ?? []).filter((o) => o.contactId === id);

  if (error || (!isLoading && !contact)) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>Contato não encontrado.</Text>
      </View>
    );
  }

  if (isLoading || !contact) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const whatsappUrl = buildWhatsAppLink(contact.phone);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{contact.name}</Text>
        <Text style={styles.phone}>{formatPhoneBR(contact.phone)}</Text>
        {contact.email && (
          <Text style={styles.email}>{contact.email}</Text>
        )}
        {contact.notes ? (
          <Text style={styles.notes}>{contact.notes}</Text>
        ) : null}
      </View>
      <Button
        title="Abrir WhatsApp"
        onPress={() => whatsappUrl && Linking.openURL(whatsappUrl)}
      />
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Oportunidades</Text>
        {opportunities.length === 0 ? (
          <Text style={styles.empty}>Nenhuma oportunidade</Text>
        ) : (
          opportunities.map((o) => (
            <Button
              key={o.id}
              title={`${o.title} — ${o.stage}`}
              variant="ghost"
              onPress={() => router.push(`/oportunidade/${o.id}`)}
            />
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb", padding: 16 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  error: { color: "#b91c1c" },
  header: { marginBottom: 16 },
  name: { fontSize: 20, fontWeight: "700", color: "#111" },
  phone: { fontSize: 16, color: "#374151", marginTop: 4 },
  email: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  notes: { fontSize: 14, color: "#4b5563", marginTop: 8 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: "#374151", marginBottom: 12 },
  empty: { fontSize: 14, color: "#9ca3af" },
});
