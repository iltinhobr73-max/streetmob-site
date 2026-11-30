"use client";

import { useActionState } from "react";

import { signIn } from "@/lib/admin/actions";

import { Field, inputClass } from "./Field";

export function LoginForm() {
  const [error, action, pending] = useActionState(signIn, null);

  return (
    <form action={action} className="mt-8 space-y-4">
      <Field label="E-mail">
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label="Senha">
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      {error && (
        <p role="alert" className="rounded-xl border border-signal/40 bg-signal/10 p-3 text-sm text-signal-soft">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-volt w-full disabled:opacity-60">
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
