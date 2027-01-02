"use client";

import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";

export default function LogoutPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [signedOutNow, setSignedOutNow] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCheckingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setCheckingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setError("");
    const { error: signOutError } = await supabase.auth.signOut({
      scope: "local",
    });
    setSigningOut(false);
    if (signOutError) {
      setError("You could not be signed out. Please try again.");
      return;
    }
    setSignedOutNow(true);
    setSession(null);
  };

  if (checkingAuth) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress aria-label="Checking sign-in status" />
      </Box>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Card variant="outlined">
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={3}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800 }}>
              {session ? "Sign out of CollegeAlly" : "Signed out"}
            </Typography>

            {error && (
              <Alert severity="error" role="alert">
                {error}
              </Alert>
            )}

            {session ? (
              <>
                <Typography variant="body1" color="text.secondary">
                  {session.user?.email ? (
                    <>
                      You are currently signed in as{" "}
                      <strong>{session.user.email}</strong>. Sign out to end
                      your session on this browser.
                    </>
                  ) : (
                    "Sign out to end your session on this browser."
                  )}
                </Typography>
                <Stack direction="row" spacing={2} flexWrap="wrap">
                  <Button
                    variant="contained"
                    color="primary"
                    disabled={signingOut}
                    onClick={handleSignOut}
                  >
                    {signingOut ? "Signing out…" : "Sign out"}
                  </Button>
                  <Button
                    variant="outlined"
                    component={NextLink}
                    href="/account"
                    disabled={signingOut}
                  >
                    Back to Account
                  </Button>
                </Stack>
              </>
            ) : (
              <>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  role={signedOutNow ? "status" : undefined}
                >
                  {signedOutNow
                    ? "You have been signed out of CollegeAlly on this browser."
                    : "You are not currently signed in."}
                </Typography>
                <Stack direction="row" spacing={2} flexWrap="wrap">
                  <Button
                    variant="contained"
                    component={NextLink}
                    href="/login"
                  >
                    Sign in
                  </Button>
                  <Button
                    variant="outlined"
                    component={NextLink}
                    href="/search"
                  >
                    Browse colleges
                  </Button>
                </Stack>
              </>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}
