// Real API layer backed by the moinote-server backend. The server stores
// cash and gold as two separate numeric fields (`amount`, `gold`) that can
// both be nonzero; this client models a moi as being exclusively cash OR
// gold (`type` + a single `amount`), matching how the Add/Edit form works.
// fromServer()/toServer() below translate between the two shapes.

import { http } from "@/services/http";

export const MOI_TYPES = ["cash", "gold"] as const;
export type MoiType = (typeof MOI_TYPES)[number];

export const MOI_DIRECTIONS = ["received", "given"] as const;
export type MoiDirection = (typeof MOI_DIRECTIONS)[number];

export type Moi = {
  id: string;
  personName: string;
  villageName: string;
  relation: string;
  functionName: string;
  direction: MoiDirection;
  type: MoiType;
  /** Rupees for type "cash", grams for type "gold". */
  amount: number;
  note?: string;
  date: number;
};

export type MoiFilters = {
  name?: string;
  villageName?: string;
};

export type MoiInput = {
  personName: string;
  villageName: string;
  relation: string;
  functionName: string;
  direction: MoiDirection;
  type: MoiType;
  amount: number;
  note?: string;
  date: number;
};

type ServerMoi = {
  _id: string;
  functionName: string;
  name: string;
  villageName: string;
  amount: number;
  gold: number;
  remarks: string;
  relationship: string;
  date: string;
  direction: MoiDirection;
};

type ServerMoiList = {
  items: ServerMoi[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

function fromServer(entry: ServerMoi): Moi {
  const isGold = entry.gold > 0;
  return {
    id: entry._id,
    personName: entry.name,
    villageName: entry.villageName,
    relation: entry.relationship,
    functionName: entry.functionName,
    direction: entry.direction,
    type: isGold ? "gold" : "cash",
    amount: isGold ? entry.gold : entry.amount,
    note: entry.remarks || undefined,
    date: new Date(entry.date).getTime(),
  };
}

function toServer(input: MoiInput) {
  return {
    functionName: input.functionName,
    name: input.personName,
    villageName: input.villageName,
    relationship: input.relation,
    remarks: input.note ?? "",
    direction: input.direction,
    amount: input.type === "cash" ? input.amount : 0,
    gold: input.type === "gold" ? input.amount : 0,
    date: new Date(input.date).toISOString(),
  };
}

const LIST_PAGE_SIZE = 100;

/**
 * Fetches every entry matching the filters, paging through the server's
 * `page`/`limit` pagination so History's totals are always computed over
 * the full data set (not just the first page).
 */
export async function fetchMois(filters: MoiFilters = {}): Promise<Moi[]> {
  const params: Record<string, string> = {};
  if (filters.name?.trim()) params.name = filters.name.trim();
  if (filters.villageName?.trim()) params.villageName = filters.villageName.trim();

  const items: ServerMoi[] = [];
  let page = 1;
  while (true) {
    const query = new URLSearchParams({ ...params, page: String(page), limit: String(LIST_PAGE_SIZE) });
    const result = await http.get<ServerMoiList>(`/moi-entries?${query.toString()}`);
    items.push(...result.items);
    if (page >= result.pagination.totalPages) break;
    page += 1;
  }

  return items.map(fromServer).sort((a, b) => b.date - a.date);
}

export async function fetchMoiById(id: string): Promise<Moi | undefined> {
  try {
    return fromServer(await http.get<ServerMoi>(`/moi-entries/${id}`));
  } catch {
    return undefined;
  }
}

export async function createMoi(input: MoiInput): Promise<Moi> {
  return fromServer(await http.post<ServerMoi>("/moi-entries", toServer(input)));
}

export async function updateMoi(id: string, input: MoiInput): Promise<Moi | undefined> {
  try {
    return fromServer(await http.patch<ServerMoi>(`/moi-entries/${id}`, toServer(input)));
  } catch {
    return undefined;
  }
}

export async function deleteMoi(id: string): Promise<void> {
  await http.delete(`/moi-entries/${id}`);
}

export type MoiTotals = {
  receivedCash: number;
  receivedGold: number;
  givenCash: number;
  givenGold: number;
};

export function computeTotals(mois: Moi[]): MoiTotals {
  return mois.reduce<MoiTotals>(
    (totals, moi) => {
      const key = `${moi.direction === "received" ? "received" : "given"}${
        moi.type === "cash" ? "Cash" : "Gold"
      }` as keyof MoiTotals;
      totals[key] += moi.amount;
      return totals;
    },
    { receivedCash: 0, receivedGold: 0, givenCash: 0, givenGold: 0 },
  );
}

export type MoiGroup = {
  functionName: string;
  mois: Moi[];
  totals: MoiTotals;
};

export function groupByFunction(mois: Moi[]): MoiGroup[] {
  const order: string[] = [];
  const byFunction = new Map<string, Moi[]>();

  for (const moi of mois) {
    if (!byFunction.has(moi.functionName)) {
      byFunction.set(moi.functionName, []);
      order.push(moi.functionName);
    }
    byFunction.get(moi.functionName)!.push(moi);
  }

  return order.map((functionName) => {
    const groupMois = byFunction.get(functionName)!;
    return { functionName, mois: groupMois, totals: computeTotals(groupMois) };
  });
}

export function formatCash(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatGold(amount: number): string {
  return `${amount.toLocaleString("en-IN")} g`;
}

export function formatAmount(moi: Pick<Moi, "type" | "amount">): string {
  return moi.type === "cash" ? formatCash(moi.amount) : formatGold(moi.amount);
}
