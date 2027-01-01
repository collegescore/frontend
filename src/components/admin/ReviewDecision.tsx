import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Paper,
  Typography,
} from "@mui/material";
import TextLink from "@/components/common/TextLink";
import type { ReviewToApprove, WrittenAnswer } from "@/types/admin";

const LABELS: Record<WrittenAnswer, string> = {
  experience: "Their experience",
  accommodations: "Accommodations",
  challenges: "Challenges",
  positive: "Positive experiences",
  groups: "Community groups",
  identity: "How they describe their identity",
};

interface ReviewDecisionProps {
  review: ReviewToApprove;
  onSave: (review: ReviewToApprove, show: WrittenAnswer[]) => Promise<void>;
}

/** One review's written answers, each with a checkbox to publish it. */
export default function ReviewDecision({
  review,
  onSave,
}: ReviewDecisionProps) {
  const [show, setShow] = useState<WrittenAnswer[]>(
    review.answers.filter((a) => a.shown).map((a) => a.answer),
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<"" | "saved" | "failed">("");
  const headingId = `review-${review.id}`;
  const date = review.created_at
    ? new Date(review.created_at).toLocaleDateString("en-US", {
        dateStyle: "long",
      })
    : "";

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      await onSave(review, show);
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

      {message === "failed" && (
        <Alert severity="error" sx={{ mb: 2 }}>
          This was not saved. Please try again.
        </Alert>
      )}
      <Button variant="contained" disabled={saving} onClick={handleSave}>
        {saving
          ? "Saving..."
          : show.length > 0
            ? `Publish ${show.length} of ${review.answers.length}`
            : "Keep hidden"}
      </Button>
      {message === "saved" && (
        <Box component="span" sx={{ ml: 2 }}>
          Saved
        </Box>
      )}
    </Paper>
  );
}
