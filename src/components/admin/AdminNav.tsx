"use client";

import { ChartColumn, ExternalLink, Image as ImageIcon, LogOut, Package, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { signOut } from "@/lib/admin/actions";

const LINKS = [
  { href: "/admin", label: "Produtos", icon: Package },
  { href: "/admin/vendas", label: "Vendas", icon: ChartColumn },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/configuracoes", label: "Loja", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  if (pathname === "/admin/login") return null;

  const active = (href: string) =>
    href === "/admin" ? pathname === "/admin" || pathname.startsWith("/admin/produtos") : pathname.startsWith(href);

  return (
    <nav aria-label="Painel" className="flex w-full items-center justify-between gap-1 overflow-x-auto sm:w-auto sm:justify-start">
      {LINKS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={active(href) ? "page" : undefined}
          className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-fog hover:text-chalk aria-[current=page]:bg-graphite aria-[current=page]:text-chalk"
        >
          <Icon size={18} aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
          <span className="sr-only sm:hidden">{label}</span>
        </Link>
      ))}
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-fog hover:text-chalk"
      >
        <ExternalLink size={18} aria-hidden="true" />
        <span className="hidden sm:inline">Ver site</span>
        <span className="sr-only sm:hidden">Ver site</span>
      </a>
      <form action={signOut}>
        <button type="submit" className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-fog hover:text-signal">
          <LogOut size={18} aria-hidden="true" />
          <span className="hidden sm:inline">Sair</span>
          <span className="sr-only sm:hidden">Sair</span>
        </button>
      </form>
    </nav>
  );
}
