import Link from "next/link";
import { formatPhoneBR } from "@correcrm/shared";

type Contact = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  notes?: string;
};

export function ContactCard({ contact }: { contact: Contact }) {
  return (
    <Link href={`/contatos/${contact.id}`}>
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:border-gray-300 hover:bg-gray-50">
        <p className="font-medium text-gray-900">{contact.name}</p>
        <p className="text-sm text-gray-500">{formatPhoneBR(contact.phone)}</p>
        {contact.email && (
          <p className="text-sm text-gray-500">{contact.email}</p>
        )}
      </div>
    </Link>
  );
}
