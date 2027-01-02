"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";
import SignInPanel from "@/components/auth/SignInPanel";
import MyReviewsSection from "@/components/account/MyReviewsSection";

export default function MyReviewsPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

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

  if (checkingAuth) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress aria-label="Checking sign-in status" />
      </Box>
    );
  }

  if (!session) {
    return <SignInPanel title="Sign in to manage your reviews" />;
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 800 }}>
          My Reviews
        </Typography>
        <MyReviewsSection cardHeadingLevel="h2" />
      </Stack>
    </Container>
  );
}
