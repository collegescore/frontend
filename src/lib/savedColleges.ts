import { useSyncExternalStore } from "react";
import { getSavedColleges, setCollegeSaved } from "@/lib/api";
import { supabase } from "@/lib/supabaseClient";
import type { SavedCollege } from "@/types/college";

interface SavedState {
  status: "loading" | "signed-out" | "failed" | "ready";
  colleges: SavedCollege[];
}

// One list for the whole page, so that a page of cards only asks for it once
const LOADING: SavedState = { status: "loading", colleges: [] };
let state = LOADING;
let userId: string | null = null;
let stopAuth: (() => void) | null = null;
const listeners = new Set<() => void>();

const setState = (next: SavedState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

const load = async (user: string) => {
  let next: SavedState;
  try {
    next = { status: "ready", colleges: await getSavedColleges() };
  } catch {
    next = { status: "failed", colleges: [] };
  }
  // Someone else may have signed in since
  if (user === userId) setState(next);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!stopAuth) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user.id ?? null;
      if (user && user === userId) return; // Repeats when the tab is reopened
      userId = user;
      if (!user) return setState({ status: "signed-out", colleges: [] });
      setState(LOADING);
      // Supabase asks for no other Supabase calls until this has returned
      setTimeout(() => load(user), 0);
    });
    stopAuth = () => data.subscription.unsubscribe();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    stopAuth?.();
    stopAuth = null;
    userId = null;
    state = LOADING;
  };
};

export const useSavedColleges = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => LOADING,
  );

/** Saves or removes a college, then updates every list and button on the page. */
export const saveCollege = async (college: SavedCollege, saved: boolean) => {
  const user = userId;
  await setCollegeSaved(college.slug, saved);
  if (user !== userId) return;
  const others = state.colleges.filter((c) => c.slug !== college.slug);
  setState({ ...state, colleges: saved ? [college, ...others] : others });
};
