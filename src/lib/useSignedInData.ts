import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { supabase } from "@/lib/supabaseClient";

type State = "loading" | "signed-out" | "forbidden" | "failed" | "ready";

/**
 * Loads data that needs someone signed in, and loads it again when they sign in or
 * out. `load` must be the same function on every render.
 */
export function useSignedInData<Param, Data>(
  load: (param: Param) => Promise<Data>,
  initialParam: Param,
) {
  const [state, setState] = useState<State>("loading");
  const [data, setData] = useState<Data | null>(null);
  const param = useRef(initialParam);
  const isSignedOut = useRef(false);
  // Only the latest request may change the page
  const latest = useRef(0);

  const run = useCallback(async () => {
    const request = ++latest.current;
    let next: State = "ready";
    let found: Data | null = null;
    try {
      const { data: auth } = await supabase.auth.getSession();
      if (auth.session) found = await load(param.current);
      else next = "signed-out";
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      next =
        status === 403 ? "forbidden" : status === 401 ? "signed-out" : "failed";
    }
    if (request !== latest.current) return;
    isSignedOut.current = next === "signed-out";
    setData(found);
    setState(next);
  }, [load]);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      // SIGNED_IN also repeats whenever the tab is reopened
      const changed =
        event === "INITIAL_SESSION" ||
        event === "SIGNED_OUT" ||
        (event === "SIGNED_IN" && isSignedOut.current);
      // Supabase asks for no other Supabase calls until this has returned
      if (changed) setTimeout(run, 0);
    });
    return () => subscription.unsubscribe();
  }, [run]);

  const reload = (newParam: Param) => {
    param.current = newParam;
    setState("loading");
    return run();
  };

  return { state, data, setData, reload };
}
