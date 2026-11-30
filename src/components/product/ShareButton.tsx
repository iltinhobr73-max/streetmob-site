"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return; // visitante cancelou
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copie o link:", url);
    }
  };

  return (
    <button type="button" onClick={share} className="btn btn-ghost" aria-live="polite">
      {copied ? <Check size={18} className="text-volt" aria-hidden="true" /> : <Share2 size={18} aria-hidden="true" />}
      {copied ? "Link copiado" : "Compartilhar"}
    </button>
  );
}
