"use server";

import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";

export type CreateState = { error?: string } | null;

export async function createRegistration(
  _prev: CreateState,
  formData: FormData
): Promise<CreateState> {
  const names = formData.getAll("pname").map((v) => String(v).trim());
  const kinds = formData.getAll("pkind").map((v) => String(v));

  const participants = names
    .map((name, i) => ({ name, kind: kinds[i] === "child" ? "child" : "adult" }))
    .filter((p) => p.name.length > 0);

  if (participants.length === 0) {
    return { error: "Informe o nome de pelo menos um participante." };
  }
  if (!participants.some((p) => p.kind === "adult")) {
    return { error: "A inscrição precisa ter pelo menos um adulto." };
  }

  const token = randomBytes(9).toString("base64url");
  const responsible =
    participants.find((p) => p.kind === "adult")?.name ?? participants[0].name;

  const [group] = await query<{ id: string }>(
    "INSERT INTO groups (responsible_name, access_token) VALUES ($1, $2) RETURNING id",
    [responsible, token]
  );
  for (const p of participants) {
    await query(
      "INSERT INTO participants (group_id, name, kind) VALUES ($1, $2, $3)",
      [group.id, p.name, p.kind]
    );
  }

  redirect(`/g/${token}?nova=1`);
}
