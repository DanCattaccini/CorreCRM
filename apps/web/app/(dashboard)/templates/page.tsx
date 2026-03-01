"use client";

import { useState } from "react";
import { useTemplates, useCreateTemplate, useDeleteTemplate } from "@/hooks/use-templates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TEMPLATE_TYPE_LABELS } from "@correcrm/shared";
import type { TemplateType } from "@correcrm/shared";
import { resolvePlaceholders } from "@correcrm/shared";
import { LoadingSpinner, EmptyState } from "@/components/ui/loading";

const TYPE_OPTIONS = [
  { value: "MESSAGE", label: TEMPLATE_TYPE_LABELS.MESSAGE },
  { value: "PROPOSAL", label: TEMPLATE_TYPE_LABELS.PROPOSAL },
];

export default function TemplatesPage() {
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [templateType, setTemplateType] = useState<TemplateType>("MESSAGE");
  const [previewId, setPreviewId] = useState<string | null>(null);

  const { data, isLoading, error } = useTemplates(
    typeFilter ? { type: typeFilter as TemplateType } : undefined
  );
  const createTemplate = useCreateTemplate();
  const deleteTemplate = useDeleteTemplate();

  const handleCreate = () => {
    createTemplate.mutate(
      { type: templateType, title, content },
      {
        onSuccess: () => {
          setModalOpen(false);
          setTitle("");
          setContent("");
        },
      }
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("Excluir este template?")) {
      deleteTemplate.mutate(id);
    }
  };

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        Erro ao carregar templates.
      </div>
    );
  }

  const templates = data?.data ?? [];
  const previewTemplate = previewId
    ? templates.find((t) => t.id === previewId)
    : null;
  const previewText = previewTemplate
    ? resolvePlaceholders(previewTemplate.content, {
        NOME: "Cliente",
        SERVICO: "Serviço",
        VALOR: "R$ 1.500,00",
      })
    : "";

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900">Templates</h1>
      <p className="mt-1 text-sm text-gray-500">
        Mensagens e propostas com placeholders
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Select
          options={[{ value: "", label: "Todos" }, ...TYPE_OPTIONS]}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        />
        <Button onClick={() => setModalOpen(true)}>Novo template</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : templates.length === 0 ? (
        <EmptyState
          title="Nenhum template"
          description="Crie um template para reutilizar mensagens."
        />
      ) : (
        <div className="mt-4 space-y-3">
          {templates.map((t) => (
            <div
              key={t.id}
              className="rounded-lg border border-gray-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-gray-900">{t.title}</span>
                  <span className="ml-2 text-sm text-gray-500">
                    {TEMPLATE_TYPE_LABELS[t.type]}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreviewId(previewId === t.id ? null : t.id)}
                  >
                    {previewId === t.id ? "Ocultar" : "Preview"}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(t.id)}
                  >
                    Excluir
                  </Button>
                </div>
              </div>
              {previewId === t.id && (
                <div className="mt-3 rounded bg-gray-50 p-3 text-sm text-gray-700 whitespace-pre-wrap">
                  {previewText}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
            <h2 className="text-lg font-semibold">Novo template</h2>
            <Select
              label="Tipo"
              options={TYPE_OPTIONS}
              value={templateType}
              onChange={(e) => setTemplateType(e.target.value as TemplateType)}
            />
            <Input
              label="Título"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="mt-3">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Conteúdo (use {"{NOME}"}, {"{SERVICO}"}, {"{VALOR}"})
              </label>
              <textarea
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleCreate}
                disabled={!title.trim() || createTemplate.isPending}
              >
                Salvar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
