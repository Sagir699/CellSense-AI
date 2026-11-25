import { createClient } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}
interface Personal {
  favorites: number[];
  recent: number[];
  searches: string[];
  messages: ChatMessage[];
  budget: string;
  purpose: string;
}
const initial: Personal = {
  favorites: [],
  recent: [],
  searches: [],
  messages: [],
  budget: "",
  purpose: "everyday",
};
function read(): Personal {
  try {
    const p = JSON.parse(localStorage.getItem("cellsense.personal.v2") || "{}");
    return {
      ...initial,
      ...p,
      favorites: Array.isArray(p.favorites)
        ? p.favorites.filter(Number.isSafeInteger)
        : [],
      recent: Array.isArray(p.recent)
        ? p.recent.filter(Number.isSafeInteger)
        : [],
      searches: Array.isArray(p.searches)
        ? p.searches.filter((s: unknown) => typeof s === "string")
        : [],
      messages: Array.isArray(p.messages)
        ? p.messages.filter(
            (m: ChatMessage) =>
              ["user", "assistant"].includes(m.role) &&
              typeof m.content === "string",
          )
        : [],
    };
  } catch {
    return initial;
  }
}
let state = read(),
  status = "Saved on this device",
  timer: ReturnType<typeof setTimeout>,
  ready = false;
const listeners = new Set<() => void>();
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const client = url && key ? createClient(url, key) : null;
const notify = () => listeners.forEach((fn) => fn());
export function updatePersonal(patch: Partial<Personal> | ((current: Personal) => Partial<Personal>)) {
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  try {
    localStorage.setItem("cellsense.personal.v2", JSON.stringify(state));
  } catch {
    status = "Storage unavailable; changes last for this visit";
  }
  notify();
  clearTimeout(timer);
  if (ready && client) timer = setTimeout(sync, 600);
}
async function sync() {
  if (!client) return;
  const { data } = await client.auth.getSession();
  if (!data.session) return;
  const { error } = await client
    .from("cellsense_profiles")
    .upsert({
      user_id: data.session.user.id,
      data: state,
      updated_at: new Date().toISOString(),
    });
  status = error
    ? "Saved on this device · cloud sync unavailable"
    : "Synced to your anonymous session";
  notify();
}
let initialization: Promise<void> | undefined;
export function initializeSession() {
  return (initialization ??= (async () => {
    if (!client) return;
    try {
      const sessionResult = await client.auth.getSession();
      let data = sessionResult.data;
      if (sessionResult.error) throw sessionResult.error;
      if (!data.session) {
        const r = await client.auth.signInAnonymously();
        if (r.error) throw r.error;
        data = r.data;
      }
      const user = data.session?.user;
      if (!user) return;
      const r = await client
        .from("cellsense_profiles")
        .select("data")
        .eq("user_id", user.id)
        .maybeSingle();
      if (r.error) throw r.error;
      const cloud = r.data?.data;
      if (cloud) {
        state = {
          ...state,
          ...cloud,
          favorites: [
            ...new Set([...state.favorites, ...(cloud.favorites || [])]),
          ],
          recent: [
            ...new Set([...state.recent, ...(cloud.recent || [])]),
          ].slice(0, 24),
          searches: [
            ...new Set([...state.searches, ...(cloud.searches || [])]),
          ].slice(0, 30),
          messages: state.messages.length
            ? state.messages
            : cloud.messages || [],
        };
        try {
          localStorage.setItem("cellsense.personal.v2", JSON.stringify(state));
        } catch {
          /* usable in memory */
        }
      }
      ready = true;
      status = "Synced to your anonymous session";
      notify();
      await sync();
    } catch {
      status = "Saved on this device · cloud session unavailable";
      notify();
    }
  })());
}
export async function authHeaders(): Promise<Record<string, string>> {
  await initializeSession();
  const session = await client?.auth.getSession();
  return session?.data.session
    ? { Authorization: `Bearer ${session.data.session.access_token}` }
    : {};
}
export function usePersonal() {
  const personal = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => state,
  );
  const sessionStatus = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => status,
  );
  return { personal, sessionStatus };
}
export function favorite(id: number) {
  updatePersonal({
    favorites: state.favorites.includes(id)
      ? state.favorites.filter((n) => n !== id)
      : [id, ...state.favorites],
  });
}
export function viewed(id: number) {
  updatePersonal({
    recent: [id, ...state.recent.filter((n) => n !== id)].slice(0, 24),
  });
}
export function searched(q: string) {
  if (q.trim())
    updatePersonal({
      searches: [
        q.trim(),
        ...state.searches.filter((s) => s !== q.trim()),
      ].slice(0, 30),
    });
}
export function clearPersonal() {
  updatePersonal({ ...initial });
  void sync();
}
