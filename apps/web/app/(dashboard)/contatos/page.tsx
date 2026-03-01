"use client";

import { useState } from "react";
import { useContacts } from "@/hooks/use-contacts";
import { ContactCard } from "@/components/contact-card";
import { SearchInput } from "@/components/search-input";
import { Pagination } from "@/components/pagination";
import { LoadingSpinner, EmptyState } from "@/components/ui/loading";

export default function ContatosPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useContacts({
    search: search || undefined,
    page,
    pageSize: 20,
  });

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        Erro ao carregar contatos.
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900">Contatos</h1>
      <p className="mt-1 text-sm text-gray-500">
        Busque por nome ou telefone
      </p>

      <div className="mt-4">
        <SearchInput
          placeholder="Buscar por nome ou telefone..."
          onChange={handleSearchChange}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : !data?.data?.length ? (
        <EmptyState
          title="Nenhum contato"
          description="Adicione contatos pela tela Colar ou crie manualmente."
        />
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((c) => (
              <ContactCard key={c.id} contact={c} />
            ))}
          </div>
          <div className="mt-4">
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={setPage}
            />
          </div>
        </>
      )}
    </div>
  );
}
