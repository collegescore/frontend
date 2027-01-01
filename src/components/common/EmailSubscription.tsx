"use client";

import { useState } from "react";
import { Box, TextField, Typography } from "@mui/material";
import { addEmail } from "@/lib/api";
import EmailInputBar from "./EmailInputBar";

// Keep me updated email button allows different color options chosen by parent component,
// defaults to primary unless specified.
interface EmailSubscriptionProps {
  buttonColor?:
    | "primary"
    | "secondary"
    | "grayscale"
    | "error"
    | "info"
    | "success"
    | "warning";
  showTargetCollege?: boolean;
}

export default function EmailSubscription({
  buttonColor = "primary",
  showTargetCollege = false,
}: EmailSubscriptionProps) {
  const [email, setEmail] = useState("");
  const [targetCollege, setTargetCollege] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string>("");

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await addEmail(email, showTargetCollege ? targetCollege : undefined);
      setEmail("");
      setTargetCollege("");
      setSubmitted(true);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to add email.";
      setError(errorMessage);
    }
  };

  return (
    <>
      {showTargetCollege && (
        <Box sx={{ width: "100%", maxWidth: 420 }}>
          <TextField
            fullWidth
            size="small"
            label="Which school do you want us to add next? (optional)"
            placeholder="e.g., University of Michigan"
            value={targetCollege}
            onChange={(e) => setTargetCollege(e.target.value)}
            inputProps={{ maxLength: 200 }}
          />
        </Box>
      )}
      <EmailInputBar
        email={email}
        setEmail={setEmail}
        onSubmit={handleEmailSubmit}
        buttonText="Keep Me Updated"
        buttonColor={buttonColor}
        captionText="By providing your email, you consent to receive periodic updates from College Score about the project and opportunities to contribute."
        loading={submitted}
      />
      {submitted && (
        <Typography
          variant="body2"
          color="success.main"
          sx={{
            mt: 2,
            fontWeight: 600,
            textAlign: "center",
          }}
          role="status"
        >
          Thanks for subscribing! We&apos;ll keep you posted.
        </Typography>
      )}
      {error && (
        <Typography
          variant="body2"
          color="error.main"
          sx={{
            mt: 2,
            fontWeight: 600,
            textAlign: "center",
          }}
          role="alert"
        >
          {error}
        </Typography>
      )}
    </>
  );
}
