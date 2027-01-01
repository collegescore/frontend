"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import AuthForm from "@/components/common/AuthForm";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";
import TextLink from "@/components/common/TextLink";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { isValidEmail } from "@/lib/emailValidation";
import { rememberReturnPath } from "@/lib/returnPath";
import { supabase } from "@/lib/supabaseClient";

const GOOGLE_ERROR =
  "Google sign-in could not start. Please try again, or use your email.";
const CHECK_EMAIL =
  "If you already have an account, that password was not right. Please try again, reset your password, or use Google. If you are new here, check your email for a link to finish creating your account.";
const CONFIRM_FIRST =
  "Please open the link we emailed you to finish creating your account, then sign in.";

interface SignInPanelProps {
  title: string;
  description?: string;
  initialError?: string;
}

/**
 * Signs people in with Google or an email and password. The email form also creates
 * an account when there is none. The parent notices the new session and moves on.
 */
export default function SignInPanel({
  title,
  description = "Your name and email are never shown with your review. We ask you to sign in to prevent spam and keep reviews authentic.",
  initialError = "",
}: SignInPanelProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isOpeningGoogle, setIsOpeningGoogle] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [announcement, setAnnouncement] = useState("");

  // Going back from Google can restore this page as it was, with the button disabled
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setIsOpeningGoogle(false);
      setAnnouncement("");
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const handleGoogle = async () => {
    setError("");
    setAnnouncement("Opening Google sign-in, please wait...");
    setIsOpeningGoogle(true);
    rememberReturnPath(window.location.pathname);

    try {
      const { error: googleError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/login` },
      });
      if (googleError) throw googleError;
    } catch (err) {
      console.error("Google sign-in could not start:", err);
      setError(GOOGLE_ERROR);
      setAnnouncement("");
      setIsOpeningGoogle(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    setError("");
    setNotice("");
    setAnnouncement("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address (e.g., name@address.com)");
      return;
    }

    setIsLoggingIn(true);
    setAnnouncement("Authenticating, please wait...");

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      if (signInError.message === "Invalid login credentials") {
        rememberReturnPath(window.location.pathname);
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/login` },
        });
        if (signUpError) {
          setError(signUpError.message);
        } else if (!data.session) {
          // Supabase does not say whether the address already has an account
          setAnnouncement("");
          setNotice(CHECK_EMAIL);
        } else {
          setAnnouncement("Account created successfully. Logging you in.");
        }
      } else if (signInError.message === "Email not confirmed") {
        setAnnouncement("");
        setNotice(CONFIRM_FIRST);
      } else {
        setError(signInError.message);
      }
    } else {
      setAnnouncement("Logged in successfully.");
    }
    setIsLoggingIn(false);
  };

  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      sx={{ minHeight: "100vh", p: { xs: 1, sm: 4 } }}
    >
      <Container maxWidth="sm" sx={{ textAlign: "center" }}>
        <ScreenReaderAnnouncement message={announcement} />
        <Typography
          component="h1"
          variant="h3"
          fontWeight="bold"
          color="primary.main"
          sx={{ mb: 2 }}
        >
          {title}
        </Typography>
        <Typography
          component="p"
          variant="h6"
          color="grayscale.main"
          sx={{ mb: 4 }}
        >
          {description}
        </Typography>

        <Stack spacing={2.5} sx={{ maxWidth: 400, mx: "auto" }}>
          {error && (
            <Alert severity="error" sx={{ textAlign: "left" }}>
              {error}
            </Alert>
          )}

          {notice && (
            <Alert severity="info" sx={{ textAlign: "left" }}>
              {notice}
            </Alert>
          )}

          <GoogleSignInButton
            onClick={handleGoogle}
            disabled={isOpeningGoogle || isLoggingIn}
          />

          {/* A separator's text is hidden from screen readers, so drop that role */}
          <Divider role="presentation" sx={{ color: "grayscale.main" }}>
            or use your email
          </Divider>

          <AuthForm
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            onSubmit={handleLogin}
            loading={isLoggingIn || isOpeningGoogle}
            buttonText={
              isLoggingIn ? "Authenticating..." : "Continue with Email"
            }
          />

          <TextLink href="/forgot-password">Forgot your password?</TextLink>

          <Typography variant="body2" color="grayscale.main">
            By continuing you agree to the{" "}
            <TextLink href="/terms">terms of use</TextLink> and the{" "}
            <TextLink href="/privacy">privacy policy</TextLink>.
          </Typography>
        </Stack>

        <Box sx={{ mt: 4 }}>
          <Button
            onClick={() => router.back()}
            variant="contained"
            color="secondary"
          >
            ← Back
          </Button>
        </Box>
      </Container>
    </Stack>
  );
}
