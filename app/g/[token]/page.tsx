import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import ConfirmButton from "@/components/ConfirmButton";
import CopyLinkButton from "@/components/CopyLinkButton";
import ParticipantList from "@/components/ParticipantList";
import { isAdmin } from "@/lib/auth";
import { getGroupByToken, getGroupsWithParticipants, getItems } from "@/lib/db";
import { ENDERECO, MAPS_URL } from "@/lib/evento";
import {
  computeItemShares,
  formatBRL,
  groupAdultCount,
  groupTotalCents,
  isGroupEligible,
  shareForGroup,
} from "@/lib/rateio";
import {
  addParticipant,
  deleteGroup,
  removeParticipant,
  updateParticipant,
} from "./actions";

export const metadata = {
  title: "Minha inscrição — Festa Julina Simões Mendes 2026",
};

export default async function GroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ nova?: string }>;
}) {
  const { token } = await params;
  const { nova } = await searchParams;

  const group = await getGroupByToken(token);
  if (!group) notFound();

  const [items, allGroups, headerList, admin] = await Promise.all([
    getItems(),
    getGroupsWithParticipants(),
    headers(),
    isAdmin(),
  ]);

  const host =
    headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost:3000";
  const proto =
    headerList.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const url = `${proto}://${host}/g/${token}`;

  const qrDataUrl = await QRCode.toDataURL(url, {
    width: 260,
    margin: 1,
    color: { dark: "#4a2c1a", light: "#ffffff" },
  });

  const shares = computeItemShares(items, allGroups);
  const myShares = shares.filter((s) => isGroupEligible(s.item, group));
  const total = groupTotalCents(shares, group);
  const myAdults = groupAdultCount(group);

  return (
    <div className="pt-4 sm:pt-6 max-w-lg mx-auto flex flex-col gap-5">
      <Link href="/" className="text-sm text-festa-brown-soft hover:underline">
        ← Início
      </Link>

      {nova === "1" && (
        <div className="rounded-xl bg-festa-green text-white font-semibold text-center p-4">
          🎉 Inscrição confirmada! Salve o QR code ou o link abaixo — ele é o seu
          acesso à inscrição.
        </div>
      )}

      <section className="card p-5 sm:p-7 text-center">
        <h2 className="text-xl font-bold mb-4">
          Inscrição de {group.responsible_name}
        </h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrDataUrl}
          alt={`QR code de acesso à inscrição de ${group.responsible_name}`}
          className="mx-auto rounded-xl border border-[#f0e2c8]"
          width={260}
          height={260}
        />
        <p className="text-xs text-festa-brown-soft mt-2">
          Apresente este QR na entrada da festa ou guarde o link para acessar
          sua inscrição.
        </p>
        <p className="text-xs text-festa-brown-soft mt-1 mb-3 break-all">{url}</p>
        <CopyLinkButton url={url} />
        <div className="mt-4 text-left">
          <ParticipantList participants={group.participants} />
        </div>
        <a
          href={MAPS_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-4 flex items-start gap-2 rounded-xl border border-[#f0e2c8] bg-white p-3 text-left text-sm hover:bg-[#fdf6e9]"
        >
          <span aria-hidden="true">📍</span>
          <span>
            <span className="font-semibold block">Local da festa</span>
            <span className="text-festa-brown-soft">{ENDERECO}</span>
          </span>
        </a>
      </section>

      <section className="card p-5 sm:p-7">
        <h3 className="font-bold mb-1">💰 Seu rateio</h3>
        {myShares.length === 0 ? (
          <p className="text-sm text-festa-brown-soft">
            Nenhum item de rateio se aplica à sua inscrição por enquanto.
          </p>
        ) : (
          <>
            <p className="text-xs text-festa-brown-soft mb-3">
              Itens gerais são divididos entre os adultos; itens de criança,
              entre as famílias com criança. Os valores se ajustam conforme
              novas inscrições chegam.
            </p>
            <ul className="divide-y divide-[#f0e2c8]">
              {myShares.map((s) => (
                <li
                  key={s.item.id}
                  className="py-2 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <span className="font-semibold">{s.item.name}</span>
                    <span className="block text-xs text-festa-brown-soft">
                      {formatBRL(s.item.value_cents)} ÷ {s.eligibleCount}{" "}
                      {s.item.split_mode === "with_children"
                        ? `família${s.eligibleCount === 1 ? "" : "s"} com criança`
                        : `adulto${s.eligibleCount === 1 ? "" : "s"}`}
                      {s.item.split_mode === "adults" &&
                        myAdults > 1 &&
                        ` × ${myAdults} adultos da sua família`}
                    </span>
                  </div>
                  <span className="font-bold whitespace-nowrap">
                    {s.unitCents !== null ? formatBRL(shareForGroup(s, group)) : "—"}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t-2 border-[#f0e2c8] mt-1 pt-3">
              <span className="font-bold">Total da sua família</span>
              <span className="font-extrabold text-festa-red text-lg">
                {formatBRL(total)}
              </span>
            </div>
          </>
        )}
      </section>

      {!admin && (
        <p className="text-sm text-festa-brown-soft text-center px-4">
          ✉️ Precisa alterar ou cancelar a inscrição? Mande mensagem para o
          administrador da festa.
        </p>
      )}

      {admin && (
        <>
          <section className="card p-5 sm:p-7 border-2 border-festa-yellow">
            <h3 className="font-bold mb-1">🔧 Edição (organizador)</h3>
            <p className="text-xs text-festa-brown-soft mb-3">
              Só você está vendo esta parte, por estar logado com o PIN.
            </p>
            <ul className="flex flex-col gap-3">
              {group.participants.map((p) => (
                <li key={p.id} className="rounded-xl border border-[#f0e2c8] bg-white p-3">
                  <form
                    action={updateParticipant.bind(null, token, p.id)}
                    className="flex flex-col gap-2"
                  >
                    <input
                      type="text"
                      name="pname"
                      defaultValue={p.name}
                      className="input"
                      required
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <select name="pkind" defaultValue={p.kind} className="input w-auto flex-1 min-w-32">
                        <option value="adult">🧑 Adulto</option>
                        <option value="child">🧒 Criança</option>
                      </select>
                      <button
                        type="submit"
                        className="rounded-lg bg-festa-green text-white text-sm font-semibold px-4 py-2"
                      >
                        Salvar
                      </button>
                      {group.participants.length > 1 && (
                        <button
                          type="submit"
                          formAction={removeParticipant.bind(null, token, p.id)}
                          className="rounded-lg border-2 border-festa-red text-festa-red text-sm font-semibold px-3 py-1.5"
                        >
                          Remover
                        </button>
                      )}
                    </div>
                  </form>
                </li>
              ))}
            </ul>

            <h4 className="font-semibold text-sm mt-5 mb-2">
              ➕ Adicionar participante
            </h4>
            <form
              action={addParticipant.bind(null, token)}
              className="flex flex-col gap-2"
            >
              <input
                type="text"
                name="pname"
                placeholder="Nome completo"
                className="input"
                required
              />
              <div className="flex items-center gap-2">
                <select name="pkind" defaultValue="adult" className="input w-auto flex-1">
                  <option value="adult">🧑 Adulto</option>
                  <option value="child">🧒 Criança</option>
                </select>
                <button type="submit" className="btn-primary text-sm py-2 px-5">
                  Adicionar
                </button>
              </div>
            </form>
          </section>

          <form action={deleteGroup.bind(null, token)} className="text-center">
            <ConfirmButton
              message={`Excluir a inscrição da família de ${group.responsible_name}? Essa ação não pode ser desfeita.`}
              className="text-sm text-festa-red font-semibold hover:underline"
            >
              🗑️ Excluir esta inscrição
            </ConfirmButton>
          </form>
        </>
      )}
    </div>
  );
}
