export type Member = { id: string; name: string; email: string; phone: string; ministry: string; status: string; joined: string };
export type Contribution = { id: string; member: string; type: string; amount: number; date: string; method: string };
export type ChurchEvent = { id: string; title: string; date: string; time: string; location: string; description: string };

const KEYS = { members: "church_members_v1", contributions: "church_contributions_v1", events: "church_events_v1" };
function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
function write<T>(key: string, value: T) { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); }
export const getMembers = () => read<Member[]>(KEYS.members, []);
export const saveMembers = (v: Member[]) => write(KEYS.members, v);
export const getContributions = () => read<Contribution[]>(KEYS.contributions, []);
export const saveContributions = (v: Contribution[]) => write(KEYS.contributions, v);
export const getEvents = () => read<ChurchEvent[]>(KEYS.events, []);
export const saveEvents = (v: ChurchEvent[]) => write(KEYS.events, v);
export const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
