"use client";

import { useActionState } from "react";
import {
  addItemAction,
  changePinAction,
  loginAction,
  type AdminFormState,
} from "./actions";

export function ChangePinForm() {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(
    changePinAction,
    null
  );
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <input
          type="password"
          name="new_pin"
          inputMode="numeric"
          placeholder="Novo PIN (4 a 8 números)"
          className="input flex-1"
          required
        />
        <button
          type="submit"
          disabled={pending}
          className="btn-primary text-sm py-2.5 px-5"
        >
          {pending ? "Salvando..." : "Trocar PIN"}
        </button>
      </div>
      {state?.error && (
        <p className="text-sm text-festa-red font-semibold">{state.error}</p>
      )}
      {state?.success && (
        <p className="text-sm text-festa-green font-semibold">{state.success}</p>
      )}
    </form>
  );
}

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
            value="adults"
            defaultChecked
            className="accent-[#c2402a]"
          />
          <span>
            <span className="font-semibold">Ratear entre os adultos</span>
            <span className="block text-xs text-festa-brown-soft">
              valor ÷ total de adultos inscritos · ex: música, bebidas, carnes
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
              Ratear entre famílias com crianças
            </span>
            <span className="block text-xs text-festa-brown-soft">
              valor ÷ nº de famílias que têm criança · ex: brinquedos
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
