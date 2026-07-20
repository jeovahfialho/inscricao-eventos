import type { GroupWithParticipants, Item } from "./db";

export type ItemShare = {
  item: Item;
  eligibleGroupCount: number;
  quotaCents: number | null; // null quando ainda não há famílias elegíveis
};

export function groupHasChildren(group: GroupWithParticipants): boolean {
  return group.participants.some((p) => p.kind === "child");
}

export function isGroupEligible(
  item: Item,
  group: GroupWithParticipants
): boolean {
  return item.split_mode === "all" || groupHasChildren(group);
}

// Cota por família de cada item: valor ÷ nº de famílias elegíveis.
export function computeItemShares(
  items: Item[],
  groups: GroupWithParticipants[]
): ItemShare[] {
  return items.map((item) => {
    const eligible = groups.filter((g) => isGroupEligible(item, g));
    return {
      item,
      eligibleGroupCount: eligible.length,
      quotaCents:
        eligible.length > 0
          ? Math.ceil(item.value_cents / eligible.length)
          : null,
    };
  });
}

export function groupTotalCents(
  shares: ItemShare[],
  group: GroupWithParticipants
): number {
  return shares.reduce((sum, share) => {
    if (share.quotaCents === null) return sum;
    if (!isGroupEligible(share.item, group)) return sum;
    return sum + share.quotaCents;
  }, 0);
}

export function formatBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

// Converte "R$ 1.234,56", "1234,56" ou "1234.56" em centavos.
export function parseBRLToCents(input: string): number | null {
  const cleaned = input.replace(/[R$\s]/g, "");
  if (!cleaned) return null;
  let normalized = cleaned;
  if (cleaned.includes(",")) {
    normalized = cleaned.replace(/\./g, "").replace(",", ".");
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}
