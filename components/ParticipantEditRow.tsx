"use client";

import { useActionState, useEffect, useState } from "react";
import {
  removeParticipant,
  updateParticipant,
  type UpdateState,
} from "@/app/g/[token]/actions";
import type { Participant } from "@/lib/db";

export default function ParticipantEditRow({
  token,
  participant,
  canRemove,
}: {
  token: string;
  participant: Participant;
  canRemove: boolean;
}) {
  const [state, formAction, pending] = useActionState<UpdateState, FormData>(
    updateParticipant.bind(null, token, participant.id),
    null
  );
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    if (state?.ok) {
      setShowSaved(true);
      const t = setTimeout(() => setShowSaved(false), 2500);
      return () => clearTimeout(t);
    }
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input
        type="text"
        name="pname"
        defaultValue={participant.name}
        className="input"
        required
      />
      <div className="flex flex-wrap items-center gap-2">
        <select
          name="pkind"
          defaultValue={participant.kind}
          className="input w-auto flex-1 min-w-32"
          disabled={pending}
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
        >
          <option value="adult">🧑 Adulto</option>
          <option value="child">🧒 Criança</option>
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-festa-green text-white text-sm font-semibold px-4 py-2 disabled:opacity-60"
        >
          {pending ? "Salvando..." : "Salvar"}
        </button>
        {canRemove && (
          <button
            type="submit"
            formAction={removeParticipant.bind(null, token, participant.id)}
            className="rounded-lg border-2 border-festa-red text-festa-red text-sm font-semibold px-3 py-1.5"
          >
            Remover
          </button>
        )}
      </div>
      {showSaved && (
        <p className="text-xs text-festa-green font-semibold">✅ Salvo!</p>
      )}
      {state?.error && (
        <p className="text-xs text-festa-red font-semibold">{state.error}</p>
      )}
    </form>
  );
}
