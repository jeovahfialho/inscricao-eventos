"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, logout, setPin, tryLogin } from "@/lib/auth";
import { query } from "@/lib/db";
import { parseBRLToCents } from "@/lib/rateio";

export type AdminFormState = { error?: string; success?: string } | null;

function revalidateAll() {
  revalidatePath("/admin");
  revalidatePath("/inscritos");
}

export async function loginAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  const pin = String(formData.get("pin") ?? "").trim();
  if (!(await tryLogin(pin))) {
    // freio simples contra tentativa e erro de PIN
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { error: "PIN incorreto. Tente novamente." };
  }
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/");
}

export async function addItemAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  if (!(await isAdmin())) return { error: "Sessão expirada. Entre novamente." };

  const name = String(formData.get("name") ?? "").trim();
  const valueCents = parseBRLToCents(String(formData.get("value") ?? ""));
  const splitMode =
    String(formData.get("split_mode")) === "with_children"
      ? "with_children"
      : "adults";

  if (!name) return { error: "Informe o nome do item." };
  if (valueCents === null || valueCents === 0) {
    return { error: "Informe um valor válido, ex: 350,00." };
  }

  await query(
    "INSERT INTO items (name, value_cents, split_mode) VALUES ($1, $2, $3)",
    [name, valueCents, splitMode]
  );
  revalidateAll();
  return null;
}

export async function changePinAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  if (!(await isAdmin())) return { error: "Sessão expirada. Entre novamente." };

  const newPin = String(formData.get("new_pin") ?? "").trim();
  if (!/^\d{4,8}$/.test(newPin)) {
    return { error: "O PIN deve ter de 4 a 8 números." };
  }
  await setPin(newPin);
  return { success: "PIN atualizado com sucesso! Use o novo PIN no próximo acesso." };
}

export async function deleteItemAction(itemId: string) {
  if (!(await isAdmin())) return;
  await query("DELETE FROM items WHERE id = $1", [itemId]);
  revalidateAll();
}

export async function deleteGroupAction(groupId: string) {
  if (!(await isAdmin())) return;
  await query("DELETE FROM groups WHERE id = $1", [groupId]);
  revalidateAll();
}
