import { useState } from "react";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useExtract } from "@/hooks/use-extract";
import { useCreateContact } from "@/hooks/use-contacts";
import { useCreateOpportunity } from "@/hooks/use-opportunities";
import { useCreateAction } from "@/hooks/use-actions";
import { Button } from "@/components/Button";
import { SOURCE_LABELS } from "@correcrm/shared";
import type { Source } from "@correcrm/shared";
import type { ExtractedDraft } from "@correcrm/shared";

const SOURCES: { value: Source; label: string }[] = [
  { value: "WHATSAPP", label: SOURCE_LABELS.WHATSAPP },
  { value: "INSTAGRAM", label: SOURCE_LABELS.INSTAGRAM },
  { value: "EMAIL", label: SOURCE_LABELS.EMAIL },
  { value: "OTHER", label: SOURCE_LABELS.OTHER },
];

export default function ColarScreen() {
  const router = useRouter();
  const [step, setStep] = useState<"paste" | "review">("paste");
  const [text, setText] = useState("");
  const [source, setSource] = useState<Source>("WHATSAPP");
  const [draft, setDraft] = useState<ExtractedDraft | null>(null);
  const [review, setReview] = useState<ExtractedDraft["fields"] | null>(null);

  const extract = useExtract();
  const createContact = useCreateContact();
  const createOpportunity = useCreateOpportunity();
  const createAction = useCreateAction();

  const handleExtract = async () => {
    if (!text.trim()) return;
    try {
      const result = await extract.mutateAsync({ text, source });
      setDraft(result);
      setReview({ ...result.fields });
      setStep("review");
    } catch {
      setStep("paste");
    }
  };

  const handleSave = async () => {
    if (!review) return;
    try {
      const contact = await createContact.mutateAsync({
        name: review.contactName ?? "Sem nome",
        phone: review.phone ?? "",
        email: review.email ?? undefined,
      });
      const opp = await createOpportunity.mutateAsync({
        contactId: contact.id,
        title: review.opportunityTitle ?? "Nova oportunidade",
        stage: "NEW",
        source: review.source,
        valueEstimatedCents: review.valueEstimatedCents ?? undefined,
      });
      const dueAt = review.suggestedNextActionDate
        ? new Date(review.suggestedNextActionDate)
        : new Date();
      await createAction.mutateAsync({
        opportunityId: opp.id,
        dueAt: dueAt.toISOString(),
        type: review.suggestedNextActionType ?? "FOLLOW_UP",
        description: "",
        status: "OPEN",
      });
      router.replace(`/oportunidade/${opp.id}`);
    } catch (e) {
      console.error(e);
    }
  };

  if (step === "paste") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.label}>Origem</Text>
        <View style={styles.sourceRow}>
          {SOURCES.map((s) => (
            <TouchableOpacity
              key={s.value}
              onPress={() => setSource(s.value)}
              style={[styles.sourceBtn, source === s.value && styles.sourceBtnActive]}
            >
              <Text style={source === s.value ? styles.sourceTextActive : styles.sourceText}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.label}>Texto da conversa</Text>
        <TextInput
          style={styles.textArea}
          multiline
          placeholder="Cole aqui..."
          value={text}
          onChangeText={setText}
          placeholderTextColor="#9ca3af"
        />
        <Button
          title={extract.isPending ? "Extraindo..." : "Extrair"}
          onPress={handleExtract}
          disabled={!text.trim() || extract.isPending}
          loading={extract.isPending}
        />
      </ScrollView>
    );
  }

  if (step === "review" && draft && review) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.label}>Revisar e salvar</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome do contato"
          value={review.contactName ?? ""}
          onChangeText={(v) => setReview({ ...review, contactName: v })}
          placeholderTextColor="#9ca3af"
        />
        <TextInput
          style={styles.input}
          placeholder="Telefone"
          value={review.phone ?? ""}
          onChangeText={(v) => setReview({ ...review, phone: v })}
          placeholderTextColor="#9ca3af"
          keyboardType="phone-pad"
        />
        <TextInput
          style={styles.input}
          placeholder="E-mail"
          value={review.email ?? ""}
          onChangeText={(v) => setReview({ ...review, email: v || null })}
          placeholderTextColor="#9ca3af"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Título da oportunidade"
          value={review.opportunityTitle ?? ""}
          onChangeText={(v) => setReview({ ...review, opportunityTitle: v })}
          placeholderTextColor="#9ca3af"
        />
        {draft.needs_user_input.length > 0 && (
          <Text style={styles.hint}>
            Preencha: {draft.needs_user_input.join(", ")}
          </Text>
        )}
        <View style={styles.row}>
          <Button title="Voltar" onPress={() => setStep("paste")} variant="secondary" />
          <Button
            title={
              createContact.isPending || createOpportunity.isPending || createAction.isPending
                ? "Salvando..."
                : "Salvar"
            }
            onPress={handleSave}
            disabled={
              !review.contactName?.trim() ||
              !review.phone?.trim() ||
              createContact.isPending ||
              createOpportunity.isPending ||
              createAction.isPending
            }
            loading={
              createContact.isPending ||
              createOpportunity.isPending ||
              createAction.isPending
            }
          />
        </View>
      </ScrollView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, paddingBottom: 32 },
  label: { fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 8 },
  sourceRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  sourceBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#e5e7eb",
  },
  sourceBtnActive: { backgroundColor: "#2563eb" },
  sourceText: { fontSize: 14, color: "#374151" },
  sourceTextActive: { fontSize: 14, color: "#fff", fontWeight: "600" },
  textArea: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    minHeight: 200,
    textAlignVertical: "top",
    backgroundColor: "#fff",
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    backgroundColor: "#fff",
    marginBottom: 12,
  },
  hint: { fontSize: 12, color: "#b45309", marginBottom: 12 },
  row: { flexDirection: "row", gap: 12, marginTop: 8 },
});
