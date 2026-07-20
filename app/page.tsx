import Link from "next/link";
import { ENDERECO, MAPS_URL } from "@/lib/evento";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center gap-8 pt-8 sm:pt-16 text-center">
      <div className="text-6xl sm:text-7xl" aria-hidden="true">
        🎉🎪🎶
      </div>
      <div className="max-w-md">
        <h2 className="text-xl sm:text-2xl font-bold mb-2">
          Bora pro arraiá?
        </h2>
        <p className="text-festa-brown-soft">
          Garanta seu lugar na festa: inscreva você e sua família, receba seu QR
          code de acesso e acompanhe o rateio das despesas da festa.
        </p>
      </div>
      <a
        href={MAPS_URL}
        target="_blank"
        rel="noreferrer"
        className="card w-full max-w-sm px-4 py-3 flex items-start gap-2 text-left text-sm hover:bg-[#fdf6e9]"
      >
        <span aria-hidden="true">📍</span>
        <span>
          <span className="font-semibold block">Local da festa</span>
          <span className="text-festa-brown-soft">{ENDERECO}</span>
        </span>
      </a>
      <div className="w-full max-w-sm flex flex-col gap-4">
        <Link href="/inscricao" className="btn-primary text-lg">
          🎟️ Quero me inscrever
        </Link>
        <Link href="/inscritos" className="btn-secondary text-lg">
          👀 Ver inscritos e rateio
        </Link>
      </div>
      <p className="text-sm text-festa-brown-soft max-w-sm">
        Já se inscreveu? Use o QR code ou o link que você recebeu para acessar
        sua inscrição.
      </p>
    </div>
  );
}
