"use client";

import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import { useRouter } from "next/navigation";
import SignInPanel from "@/components/auth/SignInPanel";
import { takeReturnPath } from "@/lib/returnPath";
import { supabase } from "@/lib/supabaseClient";

/** Whether Google or Supabase sent the person back with an error in the address. */
const returnedWithError = () =>
  [window.location.hash, window.location.search].some((part) =>
    new URLSearchParams(part.slice(1)).has("error"),
  );

/** The login page. People also return here from Google, and are then sent on. */
export default function LoginView() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [initialError, setInitialError] = useState("");
  const leaving = useRef(false);

  useEffect(() => {
    let active = true;
    const leave = () => {
      if (!active || leaving.current) return;
      leaving.current = true;
      router.replace(takeReturnPath());
    };

    const showForm = () => {
      if (!active || leaving.current) return;
      if (returnedWithError()) {
        // The address can be written by anyone, so its own message is not shown
        setInitialError(
          "Google sign-in did not finish. Please try again, or use your email.",
        );
        window.history.replaceState(null, "", window.location.pathname);
      }
      setReady(true);
    };

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => (session ? leave() : showForm()))
      .catch(showForm);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) leave();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  if (!ready) {
    return (
      <Box role="status" sx={{ p: 5, textAlign: "center" }}>
        Loading...
      </Box>
    );
  }
  return (
    <SignInPanel title="Sign in to College Score" initialError={initialError} />
  );
}
