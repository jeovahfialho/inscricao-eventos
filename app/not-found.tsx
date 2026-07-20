import Link from "next/link";

export default function NotFound() {
  return (
    <div className="pt-12 max-w-sm mx-auto text-center flex flex-col items-center gap-4">
      <div className="text-5xl" aria-hidden="true">
        🤠
      </div>
      <h2 className="text-xl font-bold">Página não encontrada</h2>
      <p className="text-sm text-festa-brown-soft">
        Esse link não existe ou a inscrição foi cancelada. Confira o link do seu
        QR code ou volte para o início.
      </p>
      <Link href="/" className="btn-primary text-sm py-2 px-6">
        Voltar ao início
      </Link>
    </div>
  );
}
