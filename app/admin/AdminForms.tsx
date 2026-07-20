"use client";

import { useActionState } from "react";
import {
  addItemAction,
  loginAction,
  type AdminFormState,
} from "./actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(
    loginAction,
    null
  );
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input
        type="password"
        name="pin"
        inputMode="numeric"
        placeholder="PIN do organizador"
        className="input text-center text-lg tracking-widest"
        autoFocus
        required
      />
      {state?.error && (
        <p className="text-sm text-festa-red font-semibold text-center">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

export function AddItemForm() {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(
    addItemAction,
    null
  );
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          name="name"
          placeholder="Item (ex: Música, Bebidas...)"
          className="input"
          required
        />
        <input
          type="text"
          name="value"
          inputMode="decimal"
          placeholder="Valor total, ex: 350,00"
          className="input"
          required
        />
      </div>
      <div className="flex flex-col gap-2 text-sm">
        <label className="flex items-center gap-2 rounded-lg border border-[#e5d5b5] bg-white p-2.5 cursor-pointer">
          <input
            type="radio"
            name="split_mode"
            value="all"
            defaultChecked
            className="accent-[#c2402a]"
          />
          <span>
            <span className="font-semibold">Ratear para todas as famílias</span>
            <span className="block text-xs text-festa-brown-soft">
              ex: música, bebidas, decoração
            </span>
          </span>
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-[#e5d5b5] bg-white p-2.5 cursor-pointer">
          <input
            type="radio"
            name="split_mode"
            value="with_children"
            className="accent-[#c2402a]"
          />
          <span>
            <span className="font-semibold">
              Apenas famílias com crianças
            </span>
            <span className="block text-xs text-festa-brown-soft">
              ex: brinquedos, recreação infantil
            </span>
          </span>
        </label>
      </div>
      {state?.error && (
        <p className="text-sm text-festa-red font-semibold">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className="btn-primary text-sm py-2.5">
        {pending ? "Salvando..." : "➕ Adicionar item de rateio"}
      </button>
    </form>
  );
}
