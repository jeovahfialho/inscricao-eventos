import Link from "next/link";
import ConfirmButton from "@/components/ConfirmButton";
import ParticipantList from "@/components/ParticipantList";
import { isAdmin } from "@/lib/auth";
import { getGroupsWithParticipants, getItems } from "@/lib/db";
import {
  computeItemShares,
  formatBRL,
  groupHasChildren,
  groupTotalCents,
} from "@/lib/rateio";
import { deleteGroupAction } from "../admin/actions";

export const metadata = {
  title: "Inscritos e rateio — Festa Julina Simões Mendes 2026",
};

export const dynamic = "force-dynamic";

export default async function InscritosPage() {
  const [groups, items, admin] = await Promise.all([
    getGroupsWithParticipants(),
    getItems(),
    isAdmin(),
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

      {admin && (
        <div className="rounded-xl border-2 border-festa-yellow bg-[#fdf6e9] text-sm p-3 text-center">
          🔧 Você está como <strong>organizador</strong>: toque em uma família
          para editá-la, ou use o botão excluir.
        </div>
      )}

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
              <li
                key={g.id}
                className="rounded-xl border border-[#f0e2c8] bg-white p-3 hover:border-festa-orange transition-colors"
              >
                <Link href={`/g/${g.access_token}`} className="block">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">
                      Família de {g.responsible_name}
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      {groupHasChildren(g) && (
                        <span className="chip bg-[#fdeee9] text-festa-orange">
                          com criança
                        </span>
                      )}
                      <span className="text-xs text-festa-brown-soft whitespace-nowrap">
                        ver QR →
                      </span>
                    </span>
                  </div>
                </Link>
                <div className="mt-2">
                  <ParticipantList participants={g.participants} />
                </div>
                {admin && (
                  <div className="mt-2 pt-2 border-t border-[#f0e2c8] flex justify-end gap-4">
                    <Link
                      href={`/g/${g.access_token}`}
                      className="text-xs font-semibold text-festa-blue hover:underline"
                    >
                      ✏️ editar
                    </Link>
                    <form action={deleteGroupAction.bind(null, g.id)}>
                      <ConfirmButton
                        message={`Excluir a inscrição da família de ${g.responsible_name}?`}
                        className="text-xs font-semibold text-festa-red hover:underline"
                      >
                        🗑️ excluir
                      </ConfirmButton>
                    </form>
                  </div>
                )}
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
              Itens gerais são divididos entre os adultos inscritos; itens de
              criança, entre as famílias que têm criança.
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
                      {formatBRL(s.item.value_cents)} ÷ {s.eligibleCount}{" "}
                      {s.item.split_mode === "with_children"
                        ? `família${s.eligibleCount === 1 ? "" : "s"} com criança`
                        : `adulto${s.eligibleCount === 1 ? "" : "s"}`}
                    </span>
                  </div>
                  <span className="font-bold whitespace-nowrap text-right">
                    {s.unitCents !== null ? (
                      <>
                        {formatBRL(s.unitCents)}
                        <span className="block text-[0.65rem] font-normal text-festa-brown-soft">
                          {s.item.split_mode === "with_children"
                            ? "por família"
                            : "por adulto"}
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

      {!admin && (
        <p className="text-xs text-festa-brown-soft text-center">
          ✉️ Precisa alterar ou cancelar uma inscrição? Mande mensagem para o
          administrador da festa. É o organizador?{" "}
          <Link href="/admin" className="underline">
            Entre com o PIN
          </Link>
          .
        </p>
      )}
    </div>
  );
}
