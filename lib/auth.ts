import { createHash } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "festa_admin";

function adminPin(): string {
  return process.env.ADMIN_PIN || "2026";
}

function pinHash(): string {
  return createHash("sha256")
    .update(`festa-julina-sm-2026:${adminPin()}`)
    .digest("hex");
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value === pinHash();
}

export async function tryLogin(pin: string): Promise<boolean> {
  if (pin !== adminPin()) return false;
  const store = await cookies();
  store.set(COOKIE_NAME, pinHash(), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 90,
    path: "/",
  });
  return true;
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
