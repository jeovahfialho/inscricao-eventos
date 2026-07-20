import Link from "next/link";
import InscricaoForm from "./InscricaoForm";

export const metadata = { title: "Inscrição — Festa Julina Simões Mendes 2026" };

export default function InscricaoPage() {
  return (
    <div className="pt-4 sm:pt-8 max-w-lg mx-auto">
      <Link href="/" className="text-sm text-festa-brown-soft hover:underline">
        ← Voltar
      </Link>
      <div className="card p-5 sm:p-7 mt-3">
        <h2 className="text-xl font-bold mb-1">Inscrição da família 🎟️</h2>
        <p className="text-sm text-festa-brown-soft mb-5">
          Coloque o nome de cada participante e marque se é adulto ou criança.
          Você pode incluir quantos participantes quiser.
        </p>
        <InscricaoForm />
      </div>
    </div>
  );
}
