"use client";

import { useActionState, useState } from "react";
import { createRegistration, type CreateState } from "./actions";

type Row = { id: number; name: string; kind: "adult" | "child" };

export default function InscricaoForm() {
  const [rows, setRows] = useState<Row[]>([{ id: 1, name: "", kind: "adult" }]);
  const [nextId, setNextId] = useState(2);
  const [state, formAction, pending] = useActionState<CreateState, FormData>(
    createRegistration,
    null
  );

  function addRow() {
    setRows((r) => [...r, { id: nextId, name: "", kind: "adult" }]);
    setNextId((n) => n + 1);
  }

  function removeRow(id: number) {
    setRows((r) => (r.length > 1 ? r.filter((row) => row.id !== id) : r));
  }

  function update(id: number, patch: Partial<Row>) {
    setRows((r) => r.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {rows.map((row, i) => (
        <div key={row.id} className="rounded-xl border border-[#f0e2c8] bg-white p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wide text-festa-brown-soft">
              Participante {i + 1}
            </span>
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => removeRow(row.id)}
                className="text-xs text-festa-red font-semibold hover:underline"
              >
                remover
              </button>
            )}
          </div>
          <input
            type="text"
            name="pname"
            value={row.name}
            onChange={(e) => update(row.id, { name: e.target.value })}
            placeholder="Nome completo"
            className="input mb-2"
            autoComplete="off"
            required={i === 0}
          />
          <input type="hidden" name="pkind" value={row.kind} />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => update(row.id, { kind: "adult" })}
              className={`rounded-lg py-2 text-sm font-semibold border-2 transition-colors ${
                row.kind === "adult"
                  ? "border-festa-green bg-festa-green text-white"
                  : "border-[#e5d5b5] bg-white text-festa-brown-soft"
              }`}
            >
              🧑 Adulto
            </button>
            <button
              type="button"
              onClick={() => update(row.id, { kind: "child" })}
              className={`rounded-lg py-2 text-sm font-semibold border-2 transition-colors ${
                row.kind === "child"
                  ? "border-festa-orange bg-festa-orange text-white"
                  : "border-[#e5d5b5] bg-white text-festa-brown-soft"
              }`}
            >
              🧒 Criança
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addRow}
        className="btn-secondary text-sm py-2.5"
      >
        ➕ Adicionar participante
      </button>

      {state?.error && (
        <p className="text-sm text-festa-red font-semibold text-center">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Enviando..." : "Confirmar inscrição ✅"}
      </button>
    </form>
  );
}
