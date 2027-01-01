"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import SignInPanel from "@/components/auth/SignInPanel";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";
import ReviewDecision from "@/components/admin/ReviewDecision";
import { ApiError, decideReview, getReviewsToApprove } from "@/lib/api";
import { supabase } from "@/lib/supabaseClient";
import type { ReviewToApprove, WrittenAnswer } from "@/types/admin";

type State = "loading" | "signed-out" | "not-admin" | "failed" | "ready";

/** Administrators choose which written answers are published. */
export default function ReviewApproval() {
  const [state, setState] = useState<State>("loading");
  const [decided, setDecided] = useState(false);
  const [reviews, setReviews] = useState<ReviewToApprove[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Only the latest request may change the page
  const latest = useRef(0);
  const isSignedOut = useRef(false);

  const load = useCallback(async (showDecided: boolean) => {
    const request = ++latest.current;
    let next: State = "ready";
    let found: ReviewToApprove[] = [];
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session) found = await getReviewsToApprove(showDecided);
      else next = "signed-out";
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      next =
        status === 403 ? "not-admin" : status === 401 ? "signed-out" : "failed";
    }
    if (request !== latest.current) return;
    setReviews(found);
    setDecided(showDecided);
    isSignedOut.current = next === "signed-out";
    setState(next);
  }, []);

  const reload = (showDecided: boolean) => {
    setState("loading");
    load(showDecided);
  };

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      // SIGNED_IN also repeats whenever the tab is reopened
      const changed =
        event === "INITIAL_SESSION" ||
        event === "SIGNED_OUT" ||
        (event === "SIGNED_IN" && isSignedOut.current);
      // Supabase asks for no other Supabase calls until this has returned
      if (changed) setTimeout(() => load(false), 0);
    });
    return () => subscription.unsubscribe();
  }, [load]);

  const save = async (review: ReviewToApprove, show: WrittenAnswer[]) => {
    await decideReview(review.id, show);
    setReviews((all) =>
      decided
        ? all.map((r) =>
            r.id === review.id
              ? {
                  ...r,
                  answers: r.answers.map((a) => ({
                    ...a,
                    shown: show.includes(a.answer),
                  })),
                }
              : r,
          )
        : all.filter((r) => r.id !== review.id),
    );
    setAnnouncement(
      show.length > 0
        ? `Saved. ${show.length} published.`
        : "Saved. Nothing from this review is published.",
    );
    // The saved review leaves the list, and would take keyboard focus with it
    if (!decided) headingRef.current?.focus();
  };

  if (state === "signed-out") {
    return <SignInPanel title="Sign in to approve reviews" />;
  }

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <ScreenReaderAnnouncement message={announcement} />
      <Typography
        ref={headingRef}
        tabIndex={-1}
        variant="h3"
        component="h1"
        sx={{ fontWeight: 700, mb: 2 }}
      >
        Approve reviews
      </Typography>

      {state === "loading" && <Box role="status">Loading reviews...</Box>}
      {state === "not-admin" && (
        <Alert severity="error">
          This page is only for College Score administrators. You are signed in
          with an account that is not one.{" "}
          <Button
            color="inherit"
            sx={{ textDecoration: "underline" }}
            onClick={() => supabase.auth.signOut()}
          >
            Sign out
          </Button>
        </Alert>
      )}
      {state === "failed" && (
        <Alert severity="error">
          The reviews could not be loaded.{" "}
          <Button
            color="inherit"
            sx={{ textDecoration: "underline" }}
            onClick={() => reload(decided)}
          >
            Try again
          </Button>
        </Alert>
      )}

      {state === "ready" && (
        <>
          <Typography sx={{ mb: 3 }}>
            Check the answers that are safe to publish. Leave out anything that
            names or identifies a person, attacks someone, or is spam.
          </Typography>
          <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
            {[false, true].map((value) => (
              <Button
                key={String(value)}
                variant={decided === value ? "contained" : "outlined"}
                aria-pressed={decided === value}
                onClick={() => reload(value)}
              >
                {value ? "Already decided" : "Waiting"}
              </Button>
            ))}
          </Stack>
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
        </>
      )}
    </Container>
  );
}
