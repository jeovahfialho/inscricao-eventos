import type { GroupWithParticipants, Item } from "./db";

export type ItemShare = {
  item: Item;
  // nº de adultos inscritos (split 'adults') ou de famílias com criança ('with_children')
  eligibleCount: number;
  unitCents: number | null; // cota por adulto ou por família; null sem elegíveis
};

export function groupHasChildren(group: GroupWithParticipants): boolean {
  return group.participants.some((p) => p.kind === "child");
}

export function groupAdultCount(group: GroupWithParticipants): number {
  return group.participants.filter((p) => p.kind === "adult").length;
}

export function isGroupEligible(
  item: Item,
  group: GroupWithParticipants
): boolean {
  return item.split_mode === "with_children"
    ? groupHasChildren(group)
    : groupAdultCount(group) > 0;
}

export function computeItemShares(
  items: Item[],
  groups: GroupWithParticipants[]
): ItemShare[] {
  return items.map((item) => {
    const eligibleCount =
      item.split_mode === "with_children"
        ? groups.filter(groupHasChildren).length
        : groups.reduce((sum, g) => sum + groupAdultCount(g), 0);
    return {
      item,
      eligibleCount,
      unitCents:
        eligibleCount > 0 ? Math.ceil(item.value_cents / eligibleCount) : null,
    };
  });
}

// Quanto uma família paga por um item: cota × nº de adultos dela ('adults')
// ou uma cota por família ('with_children').
export function shareForGroup(
  share: ItemShare,
  group: GroupWithParticipants
): number {
  if (share.unitCents === null) return 0;
  if (!isGroupEligible(share.item, group)) return 0;
  return share.item.split_mode === "with_children"
    ? share.unitCents
    : share.unitCents * groupAdultCount(group);
}

export function groupTotalCents(
  shares: ItemShare[],
  group: GroupWithParticipants
): number {
  return shares.reduce((sum, share) => sum + shareForGroup(share, group), 0);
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
