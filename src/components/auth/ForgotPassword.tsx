"use client";

import { useState } from "react";
import { Alert, Button, Container, Stack, Typography } from "@mui/material";
import EmailInputBar from "@/components/common/EmailInputBar";
import TextLink from "@/components/common/TextLink";
import { isValidEmail } from "@/lib/emailValidation";
import { supabase } from "@/lib/supabaseClient";

/** Emails a link for choosing a new password. */
export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSent(false);
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address (e.g., name@address.com)");
      return;
    }
    setSending(true);
    const { error: sendError } = await supabase.auth.resetPasswordForEmail(
      email,
      { redirectTo: `${window.location.origin}/reset-password` },
    );
    setSending(false);
    if (sendError) {
      console.error("Password reset email failed:", sendError.message);
      setError(
        "We could not send the email. Please wait a few minutes and try again, or sign in with Google.",
      );
    } else {
      setSent(true);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 5 }}>
      <Typography variant="h3" component="h1" sx={{ fontWeight: 700, mb: 2 }}>
        Forgot your password?
      </Typography>
      <Typography sx={{ mb: 3 }}>
        Enter your email, and we will send you a link to choose a new password.
      </Typography>
      <Stack component="form" spacing={2.5} noValidate onSubmit={handleSubmit}>
        <EmailInputBar
          variant="field"
          email={email}
          setEmail={setEmail}
          textFieldBg="white"
          loading={sending}
        />
        {error && <Alert severity="error">{error}</Alert>}
        {sent && (
          // The same answer either way, so nobody can test who has an account
          <Alert severity="success">
            If that address has an account, a link is on its way. It can take a
            few minutes, so please check your spam folder too.
          </Alert>
        )}
        <Button type="submit" variant="contained" disabled={sending}>
          {sending ? "Sending..." : "Email me a link"}
        </Button>
        <TextLink href="/login">Back to sign in</TextLink>
      </Stack>
    </Container>
  );
}
