import type { Metadata } from "next";

import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm pt-8">
      <h1 className="display text-5xl text-chalk uppercase">Entrar</h1>
      <p className="mt-2 text-fog">Acesso para quem cuida do catálogo da loja.</p>
      <LoginForm />
    </div>
  );
}
