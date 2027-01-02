import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

/** Whether someone is signed in, and a way to sign out of this browser. */
export function useSignOut() {
  // Not known until Supabase answers
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) =>
      setSignedIn(!!session),
    );
    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    setMessage("");
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) {
      console.error("Sign out failed:", error.message);
      setMessage("You could not be signed out. Please try again.");
      return;
    }
    setMessage("You are signed out.");
    // The button that was used is gone, and would take keyboard focus with it
    document.getElementById("main-content")?.focus();
  };

  return { signedIn, signOut, message, clearMessage: () => setMessage("") };
}
