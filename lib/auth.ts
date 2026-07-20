import { createHash } from "crypto";
import { cookies } from "next/headers";
import { query } from "./db";

const COOKIE_NAME = "festa_admin";
const SALT = "festa-julina-sm-2026";

function hash(value: string): string {
  return createHash("sha256").update(`${SALT}:${value}`).digest("hex");
}

// O PIN definido pelo organizador no /admin fica (com hash) na tabela settings;
// sem ele, vale a variável ADMIN_PIN e, por último, o padrão inicial.
async function currentPinHash(): Promise<string> {
  const rows = await query<{ value: string }>(
    "SELECT value FROM settings WHERE key = 'admin_pin_hash'"
  );
  if (rows.length > 0) return rows[0].value;
  return hash(process.env.ADMIN_PIN || "2026");
}

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax",
  maxAge: 60 * 60 * 24 * 90,
  path: "/",
} as const;

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value;
  if (!value) return false;
  return value === (await currentPinHash());
}

export async function tryLogin(pin: string): Promise<boolean> {
  const pinHash = await currentPinHash();
  if (hash(pin) !== pinHash) return false;
  const store = await cookies();
  store.set(COOKIE_NAME, pinHash, COOKIE_OPTS);
  return true;
}

export async function setPin(newPin: string): Promise<void> {
  const pinHash = hash(newPin);
  await query(
    `INSERT INTO settings (key, value) VALUES ('admin_pin_hash', $1)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [pinHash]
  );
  const store = await cookies();
  store.set(COOKIE_NAME, pinHash, COOKIE_OPTS);
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
