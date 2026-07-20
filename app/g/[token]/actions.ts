"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getGroupByToken, query } from "@/lib/db";

function revalidateAll(token: string) {
  revalidatePath(`/g/${token}`);
  revalidatePath("/inscritos");
}

// Mantém o nome da família apontando para o primeiro adulto (ou primeiro
// participante) mesmo depois de renomear/remover quem criou a inscrição.
async function syncResponsibleName(groupId: string) {
  await query(
    `UPDATE groups SET responsible_name = COALESCE(
       (SELECT name FROM participants WHERE group_id = $1
        ORDER BY (kind = 'adult') DESC, created_at ASC LIMIT 1),
       responsible_name
     ) WHERE id = $1`,
    [groupId]
  );
}

export async function addParticipant(token: string, formData: FormData) {
  const group = await getGroupByToken(token);
  if (!group) return;
  const name = String(formData.get("pname") ?? "").trim();
  const kind = String(formData.get("pkind")) === "child" ? "child" : "adult";
  if (!name) return;
  await query(
    "INSERT INTO participants (group_id, name, kind) VALUES ($1, $2, $3)",
    [group.id, name, kind]
  );
  await syncResponsibleName(group.id);
  revalidateAll(token);
}

export type UpdateState = { ok?: boolean; error?: string } | null;

export async function updateParticipant(
  token: string,
  participantId: string,
  _prev: UpdateState,
  formData: FormData
): Promise<UpdateState> {
  const group = await getGroupByToken(token);
  if (!group) return { error: "Inscrição não encontrada." };
  if (!group.participants.some((p) => p.id === participantId)) {
    return { error: "Participante não encontrado. Recarregue a página." };
  }
  const name = String(formData.get("pname") ?? "").trim();
  const kind = String(formData.get("pkind")) === "child" ? "child" : "adult";
  if (!name) return { error: "Informe o nome." };
  await query(
    "UPDATE participants SET name = $1, kind = $2 WHERE id = $3 AND group_id = $4",
    [name, kind, participantId, group.id]
  );
  await syncResponsibleName(group.id);
  revalidateAll(token);
  return { ok: true };
}

export async function removeParticipant(token: string, participantId: string) {
  const group = await getGroupByToken(token);
  if (!group) return;
  if (group.participants.length <= 1) return; // grupo precisa de ao menos 1 participante
  await query("DELETE FROM participants WHERE id = $1 AND group_id = $2", [
    participantId,
    group.id,
  ]);
  await syncResponsibleName(group.id);
  revalidateAll(token);
}

export async function deleteGroup(token: string) {
  const group = await getGroupByToken(token);
  if (!group) return;
  await query("DELETE FROM groups WHERE id = $1", [group.id]);
  revalidatePath("/inscritos");
  redirect("/");
}
