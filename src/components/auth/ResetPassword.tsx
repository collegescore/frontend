"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import TextLink from "@/components/common/TextLink";
import { returnedWithError } from "@/lib/returnedWithError";
import { supabase } from "@/lib/supabaseClient";

/** Where the emailed link leads. Opening the link has already signed them in. */
export default function ResetPassword() {
  const [state, setState] = useState<"loading" | "expired" | "form" | "saved">(
    "loading",
  );
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const failed = returnedWithError();
    supabase.auth
      .getSession()
      .then(({ data: { session } }) =>
        setState(session && !failed ? "form" : "expired"),
      )
      .catch(() => setState("expired"));
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const { error: saveError } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (saveError) setError(saveError.message);
    else setState("saved");
  };

  return (
    <Container maxWidth="xs" sx={{ py: 5 }}>
      <Typography variant="h3" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
        Choose a new password
      </Typography>
      {state === "loading" && <Box role="status">Loading...</Box>}
      {state === "expired" && (
        <Alert severity="error">
          This link has expired or was already used.{" "}
          <TextLink href="/forgot-password">Ask for a new link</TextLink>.
        </Alert>
      )}
      {state === "saved" && (
        <Alert severity="success">
          Your new password is saved, and you are signed in.{" "}
          <TextLink href="/">Go to the home page</TextLink>.
        </Alert>
      )}
      {state === "form" && (
        <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
          <TextField
            id="new-password"
            type="password"
            label="New password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            fullWidth
          />
          {error && <Alert severity="error">{error}</Alert>}
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving..." : "Save password"}
          </Button>
        </Stack>
      )}
    </Container>
  );
}
