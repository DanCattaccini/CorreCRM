"use client";

import { UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ConfigPage() {
  const handleExport = () => {
    window.open("/api/export", "_blank");
  };

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900">Configurações</h1>
      <p className="mt-1 text-sm text-gray-500">
        Sua conta e dados
      </p>

      <div className="mt-6 space-y-6">
        <section>
          <h2 className="font-medium text-gray-900">Conta</h2>
          <div className="mt-2 flex items-center gap-3">
            <UserButton afterSignOutUrl="/sign-in" />
            <span className="text-sm text-gray-500">Perfil e sair</span>
          </div>
        </section>

        <section>
          <h2 className="font-medium text-gray-900">Plano</h2>
          <div className="mt-2 flex items-center gap-2">
            <Badge className="bg-green-100 text-green-800">Free</Badge>
            <span className="text-sm text-gray-500">
              Em breve: Pro e Plus
            </span>
          </div>
        </section>

        <section>
          <h2 className="font-medium text-gray-900">Exportar dados</h2>
          <p className="mt-1 text-sm text-gray-500">
            Baixe contatos, oportunidades e ações em CSV.
          </p>
          <Button className="mt-2" variant="secondary" onClick={handleExport}>
            Exportar CSV
          </Button>
        </section>
      </div>
    </div>
  );
}
