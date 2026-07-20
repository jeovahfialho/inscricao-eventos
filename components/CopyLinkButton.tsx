"use client";

import { useState } from "react";

export default function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard indisponível (ex: http sem permissão) — mostra prompt como fallback
      window.prompt("Copie o link da sua inscrição:", url);
    }
  }

  return (
    <button type="button" onClick={copy} className="btn-secondary text-sm py-2">
      {copied ? "✅ Link copiado!" : "🔗 Copiar link da inscrição"}
    </button>
  );
}
