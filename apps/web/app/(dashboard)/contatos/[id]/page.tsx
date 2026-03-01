"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useContact } from "@/hooks/use-contacts";
import { useOpportunities } from "@/hooks/use-opportunities";
import { Button } from "@/components/ui/button";
import { buildWhatsAppLink } from "@correcrm/shared";
import { formatPhoneBR } from "@correcrm/shared";
import { LoadingSpinner } from "@/components/ui/loading";

export default function ContactDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { data: contact, isLoading, error } = useContact(id);
  const { data: oppsData } = useOpportunities({ pageSize: 50 });
  const opportunities = (oppsData?.data ?? []).filter((o) => o.contactId === id);

  if (error || (!isLoading && !contact)) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        Contato não encontrado.
      </div>
    );
  }

  if (isLoading || !contact) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppLink(contact.phone);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{contact.name}</h1>
          <p className="text-gray-600">{formatPhoneBR(contact.phone)}</p>
          {contact.email && (
            <p className="text-sm text-gray-500">{contact.email}</p>
          )}
          {contact.notes && (
            <p className="mt-2 text-sm text-gray-600">{contact.notes}</p>
          )}
        </div>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <Button>Abrir WhatsApp</Button>
        </a>
      </div>

      <div className="mt-6">
        <h2 className="font-medium text-gray-900">Oportunidades</h2>
        {opportunities.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">Nenhuma oportunidade</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {opportunities.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/oportunidades/${o.id}`}
                  className="text-blue-600 hover:underline"
                >
                  {o.title} — {o.stage}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
