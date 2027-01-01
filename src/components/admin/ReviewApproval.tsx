"use client";

import { useRef, useState } from "react";
import { Stack, Typography } from "@mui/material";
import AdminPage from "@/components/admin/AdminPage";
import ReviewDecision from "@/components/admin/ReviewDecision";
import WaitingToggle from "@/components/admin/WaitingToggle";
import { decideReview, getReviewsToApprove } from "@/lib/api";
import { useSignedInData } from "@/lib/useSignedInData";
import type { ReviewChoice, ReviewToApprove } from "@/types/admin";

/** Administrators choose which written answers are published. */
export default function ReviewApproval() {
  const [decided, setDecided] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { state, data, setData, reload } = useSignedInData(
    getReviewsToApprove,
    false as boolean,
  );
  const reviews = data ?? [];

  const save = async (review: ReviewToApprove, choice: ReviewChoice) => {
    const { show } = choice;
    await decideReview(review.id, choice);
    const withDecision = {
      ...review,
      reason: choice.reason,
      note: choice.note,
      answers: review.answers.map((a) => ({
        ...a,
        shown: show.includes(a.answer),
      })),
    };
    setData((all) =>
      decided
        ? (all ?? []).map((r) => (r.id === review.id ? withDecision : r))
        : (all ?? []).filter((r) => r.id !== review.id),
    );
    setAnnouncement(
      show.length > 0
        ? `Saved. ${show.length} published.`
        : "Saved. This review is rejected.",
    );
    // The saved review leaves the list, and would take keyboard focus with it
    if (!decided) headingRef.current?.focus();
  };

  return (
    <AdminPage
      title="Approve reviews"
      path="/admin"
      state={state}
      announcement={announcement}
      headingRef={headingRef}
      onRetry={() => reload(decided)}
    >
      <Typography sx={{ mb: 3 }}>
        Check the answers that are safe to publish. Leave out anything that
        names or identifies a person, attacks someone, or is spam. If you check
        nothing, the whole review is rejected: it is taken off the site and its
        ratings no longer count.
      </Typography>
      <WaitingToggle
        decided={decided}
        onChange={(value) => {
          setDecided(value);
          reload(value);
        }}
      />
      {reviews.length === 0 ? (
        <Typography>
          {decided
            ? "No reviews have been decided yet."
            : "No reviews are waiting."}
        </Typography>
      ) : (
        <Stack spacing={3}>
          {reviews.map((review) => (
            <ReviewDecision key={review.id} review={review} onSave={save} />
          ))}
        </Stack>
      )}
    </AdminPage>
  );
}
