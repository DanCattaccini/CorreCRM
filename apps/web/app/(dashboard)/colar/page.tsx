"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useExtract } from "@/hooks/use-extract";
import { useCreateContact } from "@/hooks/use-contacts";
import { useCreateOpportunity } from "@/hooks/use-opportunities";
import { useCreateAction } from "@/hooks/use-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SOURCE_LABELS } from "@correcrm/shared";
import type { Source } from "@correcrm/shared";
import type { ExtractedDraft } from "@correcrm/shared";

const SOURCE_OPTIONS: { value: Source; label: string }[] = [
  { value: "WHATSAPP", label: SOURCE_LABELS.WHATSAPP },
  { value: "INSTAGRAM", label: SOURCE_LABELS.INSTAGRAM },
  { value: "EMAIL", label: SOURCE_LABELS.EMAIL },
  { value: "OTHER", label: SOURCE_LABELS.OTHER },
];

export default function ColarPage() {
  const router = useRouter();
  const [step, setStep] = useState<"paste" | "review" | "done">("paste");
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
      router.push(`/oportunidades/${opp.id}`);
    } catch (e) {
      console.error(e);
    }
  };

  if (step === "paste") {
    return (
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Colar conversa</h1>
        <p className="mt-1 text-sm text-gray-500">
          Cole uma conversa do WhatsApp, Instagram ou e-mail para extrair contato e oportunidade.
        </p>
        <div className="mt-4">
          <Select
            label="Origem"
            options={SOURCE_OPTIONS}
            value={source}
            onChange={(e) => setSource(e.target.value as Source)}
          />
          <div className="mt-3">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Texto da conversa
            </label>
            <textarea
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              rows={12}
              placeholder="Cole aqui..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <Button
            className="mt-4"
            onClick={handleExtract}
            disabled={!text.trim() || extract.isPending}
          >
            {extract.isPending ? "Extraindo..." : "Extrair"}
          </Button>
        </div>
      </div>
    );
  }

  if (step === "review" && draft && review) {
    return (
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Revisar e salvar</h1>
        <p className="mt-1 text-sm text-gray-500">
          Confira os dados extraídos e edite se necessário.
        </p>
        <div className="mt-4 space-y-4">
          <Input
            label="Nome do contato"
            value={review.contactName ?? ""}
            onChange={(e) => setReview({ ...review, contactName: e.target.value })}
          />
          <Input
            label="Telefone"
            value={review.phone ?? ""}
            onChange={(e) => setReview({ ...review, phone: e.target.value })}
          />
          <Input
            label="E-mail"
            value={review.email ?? ""}
            onChange={(e) => setReview({ ...review, email: e.target.value || null })}
          />
          <Input
            label="Título da oportunidade"
            value={review.opportunityTitle ?? ""}
            onChange={(e) => setReview({ ...review, opportunityTitle: e.target.value })}
          />
          {draft.needs_user_input.length > 0 && (
            <p className="text-sm text-amber-700">
              Preencha: {draft.needs_user_input.join(", ")}
            </p>
          )}
          <div className="flex gap-2">
            <Button onClick={() => setStep("paste")} variant="secondary">
              Voltar
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                !review.contactName?.trim() ||
                !review.phone?.trim() ||
                createContact.isPending ||
                createOpportunity.isPending ||
                createAction.isPending
              }
            >
              {createContact.isPending || createOpportunity.isPending || createAction.isPending
                ? "Salvando..."
                : "Salvar"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
