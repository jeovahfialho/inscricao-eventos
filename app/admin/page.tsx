import Link from "next/link";
import ConfirmButton from "@/components/ConfirmButton";
import { isAdmin } from "@/lib/auth";
import { dbHost, getGroupsWithParticipants, getItems } from "@/lib/db";
import { formatBRL } from "@/lib/rateio";
import {
  deleteGroupAction,
  deleteItemAction,
  logoutAction,
} from "./actions";
import { AddItemForm, ChangePinForm, LoginForm } from "./AdminForms";

export const metadata = {
  title: "Organizador — Festa Julina Simões Mendes 2026",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdmin();

  if (!authed) {
    return (
      <div className="pt-8 max-w-sm mx-auto">
        <Link href="/" className="text-sm text-festa-brown-soft hover:underline">
          ← Início
        </Link>
        <div className="card p-6 mt-3 text-center">
          <h2 className="text-xl font-bold mb-1">🔐 Área do organizador</h2>
          <p className="text-sm text-festa-brown-soft mb-4">
            Digite o PIN para gerenciar os itens do rateio.
          </p>
          <LoginForm />
        </div>
      </div>
    );
  }

  const [items, groups] = await Promise.all([
    getItems(),
    getGroupsWithParticipants(),
  ]);

  return (
    <div className="pt-4 sm:pt-6 max-w-lg mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-festa-brown-soft hover:underline">
          ← Início
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-sm text-festa-brown-soft hover:underline"
          >
            Sair
          </button>
        </form>
      </div>

      <section className="card p-5 sm:p-7">
        <h2 className="text-xl font-bold mb-1">🧾 Itens do rateio</h2>
        <p className="text-sm text-festa-brown-soft mb-4">
          É aqui que você define <strong>o que será rateado</strong> entre as
          famílias (música, bebidas, brinquedos...), com o valor total e a
          regra de divisão de cada item.
        </p>
        {items.length === 0 ? (
          <p className="text-sm text-festa-brown-soft mb-4">
            Nenhum item cadastrado ainda.
          </p>
        ) : (
          <ul className="divide-y divide-[#f0e2c8] mb-5">
            {items.map((item) => (
              <li
                key={item.id}
                className="py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <span className="font-semibold">{item.name}</span>
                  <span className="block text-xs text-festa-brown-soft">
                    {formatBRL(item.value_cents)} ·{" "}
                    {item.split_mode === "adults"
                      ? "entre os adultos"
                      : "entre famílias com crianças"}
                  </span>
                </div>
                <form action={deleteItemAction.bind(null, item.id)}>
                  <ConfirmButton
                    message={`Excluir o item "${item.name}" do rateio?`}
                    className="text-festa-red text-xs font-semibold hover:underline"
                  >
                    excluir
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
        <AddItemForm />
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="text-xl font-bold mb-1">👨‍👩‍👧‍👦 Inscrições</h2>
        <p className="text-sm text-festa-brown-soft mb-4">
          Para <strong>editar</strong> uma família (nomes, adulto/criança),
          toque nela na página de{" "}
          <Link href="/inscritos" className="underline">
            inscritos
          </Link>{" "}
          enquanto estiver logado como organizador.
        </p>
        {groups.length === 0 ? (
          <p className="text-sm text-festa-brown-soft">
            Nenhuma inscrição ainda.
          </p>
        ) : (
          <ul className="divide-y divide-[#f0e2c8]">
            {groups.map((g) => (
              <li
                key={g.id}
                className="py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <span className="font-semibold">
                    Família de {g.responsible_name}
                  </span>
                  <span className="block text-xs text-festa-brown-soft">
                    {g.participants
                      .map((p) => `${p.kind === "child" ? "🧒" : "🧑"} ${p.name}`)
                      .join(" · ")}
                  </span>
                </div>
                <form action={deleteGroupAction.bind(null, g.id)}>
                  <ConfirmButton
                    message={`Excluir a inscrição da família de ${g.responsible_name}?`}
                    className="text-festa-red text-xs font-semibold hover:underline"
                  >
                    excluir
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="text-xl font-bold mb-1">💾 Backup das inscrições</h2>
        <p className="text-sm text-festa-brown-soft mb-4">
          Baixe uma cópia de todas as famílias, participantes e itens do
          rateio. Guarde o arquivo de tempos em tempos — é o seguro contra
          qualquer acidente com o banco de dados.
        </p>
        <a
          href="/admin/export"
          className="btn-primary text-sm py-2 px-4 inline-block"
        >
          ⬇️ Baixar backup (JSON)
        </a>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="text-xl font-bold mb-1">🔑 PIN do organizador</h2>
        <p className="text-sm text-festa-brown-soft mb-4">
          Troque o PIN de acesso a esta área. A mudança vale na hora.
        </p>
        <ChangePinForm />
      </section>

      <p className="text-[0.65rem] text-festa-brown-soft text-center">
        🗄️ Banco conectado: {dbHost() ?? "não configurado"}
      </p>
    </div>
  );
}
