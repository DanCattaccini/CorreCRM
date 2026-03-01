"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";

const links = [
  { href: "/hoje", label: "Hoje" },
  { href: "/colar", label: "Colar" },
  { href: "/pipeline", label: "Pipeline" },
  { href: "/contatos", label: "Contatos" },
  { href: "/templates", label: "Templates" },
  { href: "/config", label: "Config" },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden md:flex w-52 flex-col border-r border-gray-200 bg-white p-4">
        <div className="mb-6 flex items-center gap-2">
          <span className="font-semibold text-gray-900">CorreCRM</span>
        </div>
        <nav className="flex flex-col gap-1">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                pathname === href
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto pt-4">
          <UserButton afterSignOutUrl="/sign-in" />
        </div>
      </aside>

      <nav className="fixed bottom-0 left-0 right-0 z-10 flex border-t border-gray-200 bg-white md:hidden">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`flex-1 py-3 text-center text-xs font-medium ${
              pathname === href
                ? "text-blue-600 border-t-2 border-blue-600 pt-2"
                : "text-gray-500"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
