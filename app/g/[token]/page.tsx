import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import ConfirmButton from "@/components/ConfirmButton";
import CopyLinkButton from "@/components/CopyLinkButton";
import { getGroupByToken, getGroupsWithParticipants, getItems } from "@/lib/db";
import {
  computeItemShares,
  formatBRL,
  groupTotalCents,
  isGroupEligible,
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

  const [items, allGroups, headerList] = await Promise.all([
    getItems(),
    getGroupsWithParticipants(),
    headers(),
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
  const adults = group.participants.filter((p) => p.kind === "adult").length;
  const children = group.participants.filter((p) => p.kind === "child").length;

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
        <h2 className="text-xl font-bold mb-1">
          Inscrição de {group.responsible_name}
        </h2>
        <p className="text-sm text-festa-brown-soft mb-4">
          {adults} adulto{adults === 1 ? "" : "s"}
          {children > 0 &&
            ` · ${children} criança${children === 1 ? "" : "s"}`}
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrDataUrl}
          alt={`QR code de acesso à inscrição de ${group.responsible_name}`}
          className="mx-auto rounded-xl border border-[#f0e2c8]"
          width={260}
          height={260}
        />
        <p className="text-xs text-festa-brown-soft mt-3 mb-3 break-all">{url}</p>
        <CopyLinkButton url={url} />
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
              Divisão por família. Os valores se ajustam conforme novas
              inscrições chegam.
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
                      {formatBRL(s.item.value_cents)} ÷ {s.eligibleGroupCount}{" "}
                      família{s.eligibleGroupCount === 1 ? "" : "s"}
                      {s.item.split_mode === "with_children" &&
                        " (só quem tem criança)"}
                    </span>
                  </div>
                  <span className="font-bold whitespace-nowrap">
                    {s.quotaCents !== null ? formatBRL(s.quotaCents) : "—"}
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

      <section className="card p-5 sm:p-7">
        <h3 className="font-bold mb-3">✏️ Participantes</h3>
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
          message="Tem certeza que deseja cancelar a inscrição de toda a família? Essa ação não pode ser desfeita."
          className="text-sm text-festa-red font-semibold hover:underline"
        >
          🗑️ Cancelar inscrição da família
        </ConfirmButton>
      </form>
    </div>
  );
}
