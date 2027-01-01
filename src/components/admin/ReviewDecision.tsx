import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormLabel,
  Paper,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";
import TextLink from "@/components/common/TextLink";
import type {
  HiddenReason,
  ReviewChoice,
  ReviewToApprove,
  WrittenAnswer,
} from "@/types/admin";

const LABELS: Record<WrittenAnswer, string> = {
  experience: "Their experience",
  accommodations: "Accommodations",
  challenges: "Challenges",
  positive: "Positive experiences",
  groups: "Community groups",
  identity: "How they describe their identity",
};

const REASONS: { value: HiddenReason; label: string }[] = [
  { value: "test", label: "It is a test" },
  { value: "offensive", label: "It is offensive" },
  { value: "other", label: "Other" },
];

interface ReviewDecisionProps {
  review: ReviewToApprove;
  onSave: (review: ReviewToApprove, choice: ReviewChoice) => Promise<void>;
}

/** One review's written answers, each with a checkbox to publish it. */
export default function ReviewDecision({
  review,
  onSave,
}: ReviewDecisionProps) {
  const [show, setShow] = useState<WrittenAnswer[]>(
    review.answers.filter((a) => a.shown).map((a) => a.answer),
  );
  const [reason, setReason] = useState(review.reason ?? undefined);
  const [note, setNote] = useState(review.note ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<"" | "saved" | "failed">("");
  const headingId = `review-${review.id}`;
  const date = review.created_at
    ? new Date(review.created_at).toLocaleDateString("en-US", {
        dateStyle: "long",
      })
    : "";

  const hidesSomething = show.length < review.answers.length;

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await onSave(
        review,
        hidesSomething
          ? { show, reason, ...(reason === "other" && { note }) }
          : { show },
      );
      setMessage("saved");
    } catch {
      setMessage("failed");
    }
    setSaving(false);
  };

  return (
    <Paper
      component="section"
      aria-labelledby={headingId}
      variant="outlined"
      sx={{ p: 3 }}
    >
      <Typography id={headingId} variant="h6" component="h2">
        {review.college_slug}
      </Typography>
      <Typography sx={{ mb: 2, color: "text.secondary" }}>
        {[review.relationship, date].filter(Boolean).join(", ")}{" "}
        <TextLink href={`/colleges/${review.college_slug}`}>
          College page
        </TextLink>
      </Typography>

      <form onSubmit={handleSave}>
        {review.answers.map(({ answer, texts }) => (
          <Box key={answer} sx={{ mb: 2 }}>
            <Typography component="h3" sx={{ fontWeight: 700 }}>
              {LABELS[answer]}
            </Typography>
            {texts.map((text, i) => (
              <Typography
                key={i}
                sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
              >
                {text}
              </Typography>
            ))}
            <FormControlLabel
              label={`Publish: ${LABELS[answer]}`}
              control={
                <Checkbox
                  checked={show.includes(answer)}
                  onChange={(event) => {
                    setMessage("");
                    setShow((all) =>
                      event.target.checked
                        ? [...all, answer]
                        : all.filter((a) => a !== answer),
                    );
                  }}
                />
              }
            />
          </Box>
        ))}

        {hidesSomething && (
          <FormControl
            component="fieldset"
            required
            sx={{ display: "block", mb: 2, border: 0, p: 0 }}
          >
            <FormLabel component="legend" id={`${headingId}-reason`}>
              {show.length > 0
                ? "Why are you hiding the rest?"
                : "Why are you rejecting this review?"}
            </FormLabel>
            <RadioGroup
              row
              aria-labelledby={`${headingId}-reason`}
              name={`${headingId}-reason`}
              value={reason ?? ""}
              onChange={(event) => {
                setMessage("");
                setReason(event.target.value as HiddenReason);
              }}
            >
              {REASONS.map(({ value, label }) => (
                <FormControlLabel
                  key={value}
                  value={value}
                  label={label}
                  control={<Radio slotProps={{ input: { required: true } }} />}
                />
              ))}
            </RadioGroup>
            {reason === "other" && (
              <TextField
                id={`${headingId}-note`}
                label="What is the reason?"
                value={note}
                onChange={(event) => {
                  setMessage("");
                  setNote(event.target.value);
                }}
                slotProps={{ htmlInput: { maxLength: 500 } }}
                required
                fullWidth
                sx={{ mt: 1 }}
              />
            )}
          </FormControl>
        )}

        {message === "failed" && (
          <Alert severity="error" sx={{ mb: 2 }}>
            This was not saved. Please try again.
          </Alert>
        )}
        <Button type="submit" variant="contained" disabled={saving}>
          {saving
            ? "Saving..."
            : show.length > 0
              ? `Publish ${show.length} of ${review.answers.length}`
              : "Reject review"}
        </Button>
        {message === "saved" && (
          <Box component="span" role="status" sx={{ ml: 2 }}>
            Saved
          </Box>
        )}
      </form>
    </Paper>
  );
}
