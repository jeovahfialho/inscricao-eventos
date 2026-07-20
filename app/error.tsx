"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="pt-12 max-w-sm mx-auto text-center flex flex-col items-center gap-4">
      <div className="text-5xl" aria-hidden="true">
        🌧️
      </div>
      <h2 className="text-xl font-bold">Ops, algo deu errado no arraiá</h2>
      <p className="text-sm text-festa-brown-soft">
        Não conseguimos completar essa ação agora. Pode ser uma instabilidade
        momentânea — tente de novo em instantes.
      </p>
      <button type="button" onClick={reset} className="btn-primary text-sm py-2 px-6">
        Tentar de novo
      </button>
    </div>
  );
}
