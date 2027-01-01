import { useState } from "react";
import { Alert, Button, Stack, TextField } from "@mui/material";
import { requestCollegeAccess } from "@/lib/api";
import type { CollegeAccessStatus } from "@/types/admin";

interface AccessRequestFormProps {
  slug: string;
  onSent: (status: CollegeAccessStatus) => void;
}

export default function AccessRequestForm({
  slug,
  onSent,
}: AccessRequestFormProps) {
  const [role, setRole] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      onSent(await requestCollegeAccess(slug, role, note));
    } catch {
      setError("Your request was not sent. Please try again.");
      setSending(false);
    }
  };

  return (
    <Stack component="form" spacing={3} onSubmit={handleSubmit}>
      <TextField
        label="Your role at the college"
        value={role}
        onChange={(event) => setRole(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 200 } }}
        required
      />
      <TextField
        label="Anything else we should know (optional)"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 1000 } }}
        multiline
        minRows={3}
      />
      {error && <Alert severity="error">{error}</Alert>}
      <Button type="submit" variant="contained" disabled={sending}>
        {sending ? "Sending..." : "Ask for access"}
      </Button>
    </Stack>
  );
}
