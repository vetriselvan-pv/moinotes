// Placeholder API layer backed by an in-memory store with a simulated network
// delay. Swap the bodies of fetchMois/createMoi for real HTTP calls when the
// backend is ready — the function signatures are meant to stay stable.

export const MOI_TAGS = ["personal", "work", "idea", "journal"] as const;
export type MoiTag = (typeof MOI_TAGS)[number];

export type Moi = {
  id: string;
  title: string;
  content: string;
  tag: MoiTag;
  createdAt: number;
};

export type MoiFilters = {
  query?: string;
  tag?: MoiTag;
  from?: number;
  to?: number;
};

const MOCK_DELAY_MS = 400;
const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

let store: Moi[] = [
  {
    id: "1",
    title: "Welcome to Moi Note",
    content: "This is your first moi. It's loaded from the (mock) API, not local state.",
    tag: "personal",
    createdAt: now - 1 * DAY,
  },
  {
    id: "2",
    title: "Sprint planning notes",
    content: "Discuss backlog grooming and sprint goals for next cycle.",
    tag: "work",
    createdAt: now - 3 * DAY,
  },
  {
    id: "3",
    title: "App icon idea",
    content: "Maybe a simple notebook with a folded corner?",
    tag: "idea",
    createdAt: now - 10 * DAY,
  },
  {
    id: "4",
    title: "Gratitude journal",
    content: "Grateful for a productive week and good coffee.",
    tag: "journal",
    createdAt: now - 20 * DAY,
  },
  {
    id: "5",
    title: "Standup summary",
    content: "Blocked on API access, otherwise on track.",
    tag: "work",
    createdAt: now - 35 * DAY,
  },
];

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS));
}

export async function fetchMois(filters: MoiFilters = {}): Promise<Moi[]> {
  const { query, tag, from, to } = filters;
  const normalizedQuery = query?.trim().toLowerCase();

  const results = store.filter((moi) => {
    if (tag && moi.tag !== tag) return false;
    if (from && moi.createdAt < from) return false;
    if (to && moi.createdAt > to) return false;
    if (normalizedQuery && !`${moi.title} ${moi.content}`.toLowerCase().includes(normalizedQuery)) {
      return false;
    }
    return true;
  });

  return delay([...results].sort((a, b) => b.createdAt - a.createdAt));
}

export type CreateMoiInput = {
  title: string;
  content: string;
  tag: MoiTag;
};

export async function createMoi(input: CreateMoiInput): Promise<Moi> {
  const moi: Moi = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: Date.now(),
    ...input,
  };
  store = [moi, ...store];
  return delay(moi);
}
