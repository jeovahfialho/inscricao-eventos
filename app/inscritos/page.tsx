import Link from "next/link";
import { getGroupsWithParticipants, getItems } from "@/lib/db";
import {
  computeItemShares,
  formatBRL,
  groupHasChildren,
  groupTotalCents,
} from "@/lib/rateio";

export const metadata = {
  title: "Inscritos e rateio — Festa Julina Simões Mendes 2026",
};

export const dynamic = "force-dynamic";

export default async function InscritosPage() {
  const [groups, items] = await Promise.all([
    getGroupsWithParticipants(),
    getItems(),
  ]);

  const shares = computeItemShares(items, groups);
  const allParticipants = groups.flatMap((g) => g.participants);
  const adults = allParticipants.filter((p) => p.kind === "adult").length;
  const children = allParticipants.filter((p) => p.kind === "child").length;

  return (
    <div className="pt-4 sm:pt-6 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Link href="/" className="text-sm text-festa-brown-soft hover:underline">
          ← Início
        </Link>
        <Link href="/inscricao" className="btn-primary text-sm py-2 px-4">
          🎟️ Quero me inscrever
        </Link>
      </div>

      <section className="card p-5 sm:p-7">
        <h2 className="text-xl font-bold mb-3">👨‍👩‍👧‍👦 Quem já vai pro arraiá</h2>
        <div className="flex gap-2 flex-wrap mb-4">
          <span className="chip bg-festa-red text-white">
            {groups.length} família{groups.length === 1 ? "" : "s"}
          </span>
          <span className="chip bg-festa-green text-white">
            🧑 {adults} adulto{adults === 1 ? "" : "s"}
          </span>
          <span className="chip bg-festa-orange text-white">
            🧒 {children} criança{children === 1 ? "" : "s"}
          </span>
        </div>
        {groups.length === 0 ? (
          <p className="text-sm text-festa-brown-soft">
            Ninguém se inscreveu ainda. Seja o primeiro! 🎉
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {groups.map((g) => (
              <li key={g.id} className="rounded-xl border border-[#f0e2c8] bg-white p-3">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold">Família de {g.responsible_name}</span>
                  {groupHasChildren(g) && (
                    <span className="chip bg-[#fdeee9] text-festa-orange">
                      com criança
                    </span>
                  )}
                </div>
                <p className="text-sm text-festa-brown-soft">
                  {g.participants
                    .map((p) => `${p.kind === "child" ? "🧒" : "🧑"} ${p.name}`)
                    .join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="text-xl font-bold mb-1">💰 Rateio das despesas</h2>
        {items.length === 0 ? (
          <p className="text-sm text-festa-brown-soft">
            Os itens do rateio ainda não foram definidos pelo organizador.
          </p>
        ) : (
          <>
            <p className="text-xs text-festa-brown-soft mb-3">
              Divisão por família. Itens de criança são divididos apenas entre
              as famílias que têm criança.
            </p>
            <ul className="divide-y divide-[#f0e2c8]">
              {shares.map((s) => (
                <li
                  key={s.item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <span className="font-semibold">{s.item.name}</span>
                    <span className="block text-xs text-festa-brown-soft">
                      {formatBRL(s.item.value_cents)} ÷ {s.eligibleGroupCount}{" "}
                      família{s.eligibleGroupCount === 1 ? "" : "s"}
                      {s.item.split_mode === "with_children"
                        ? " (só quem tem criança)"
                        : " (todas)"}
                    </span>
                  </div>
                  <span className="font-bold whitespace-nowrap text-right">
                    {s.quotaCents !== null ? (
                      <>
                        {formatBRL(s.quotaCents)}
                        <span className="block text-[0.65rem] font-normal text-festa-brown-soft">
                          por família
                        </span>
                      </>
                    ) : (
                      <span className="text-xs font-normal text-festa-brown-soft">
                        aguardando inscrições
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            {groups.length > 0 && (
              <>
                <h3 className="font-bold text-sm mt-5 mb-2">
                  Quanto cada família paga
                </h3>
                <ul className="divide-y divide-[#f0e2c8]">
                  {groups.map((g) => (
                    <li
                      key={g.id}
                      className="py-2 flex items-center justify-between gap-3 text-sm"
                    >
                      <span>Família de {g.responsible_name}</span>
                      <span className="font-bold">
                        {formatBRL(groupTotalCents(shares, g))}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}
