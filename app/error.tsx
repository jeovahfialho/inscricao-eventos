"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="pt-12 max-w-sm mx-auto text-center flex flex-col items-center gap-4">
      <div className="text-5xl" aria-hidden="true">
        🌧️
      </div>
      <h2 className="text-xl font-bold">Ops, algo deu errado no arraiá</h2>
      <p className="text-sm text-festa-brown-soft">
        Não conseguimos completar essa ação agora. Se o site acabou de ser
        atualizado, recarregar a página resolve.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="btn-primary text-sm py-2 px-6"
      >
        🔄 Recarregar página
      </button>
      <button
        type="button"
        onClick={reset}
        className="text-sm text-festa-brown-soft underline"
      >
        Tentar de novo sem recarregar
      </button>
    </div>
  );
}
