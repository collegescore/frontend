"use client";

import { Box, CircularProgress, Container } from "@mui/material";
import SignInPanel from "@/components/auth/SignInPanel";
import SavedCollegesSection from "@/components/account/SavedCollegesSection";
import { useSavedColleges } from "@/lib/savedColleges";

export default function SavedPage() {
  const { status } = useSavedColleges();

  if (status === "loading") {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress aria-label="Loading your saved colleges" />
      </Box>
    );
  }
  if (status === "signed-out") {
    return (
      <SignInPanel
        title="Sign in to see your saved colleges"
        description="Only you can see the colleges you save."
      />
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <SavedCollegesSection headingLevel="h1" />
    </Container>
  );
}
