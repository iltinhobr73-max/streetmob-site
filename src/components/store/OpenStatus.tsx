"use client";

import { useStoreSettings } from "@/components/layout/StoreSettingsProvider";
import { useEffect, useState } from "react";

import { getOpenStatus, type OpenStatus as Status } from "@/lib/hours";

/**
 * Selo ABERTO/FECHADO calculado no navegador (fuso de São Paulo),
 * para nunca ficar desatualizado pelo cache da página.
 */
export function OpenStatus({ className = "" }: { className?: string }) {
  const { hours } = useStoreSettings();
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const update = () => setStatus(getOpenStatus(new Date(), hours));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [hours]);

  if (!status) {
    return <span className={`inline-block h-8 w-40 animate-pulse rounded-full bg-graphite ${className}`} aria-hidden="true" />;
  }

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-sm ${
        status.open ? "border-volt/40 bg-volt/10 text-volt-soft" : "border-signal/40 bg-signal/10 text-signal-soft"
      } ${className}`}
    >
      <span className="relative flex size-2.5">
        {status.open && <span className="absolute inset-0 animate-ping rounded-full bg-volt opacity-60" />}
        <span className={`relative size-2.5 rounded-full ${status.open ? "bg-volt" : "bg-signal"}`} />
      </span>
      <strong className="font-semibold">{status.open ? "Aberto agora" : "Fechado agora"}</strong>
      <span className="text-fog">{status.detail}</span>
    </span>
  );
}
