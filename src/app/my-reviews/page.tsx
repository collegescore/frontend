"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";
import SignInPanel from "@/components/auth/SignInPanel";
import { deleteMyReview, getMyReviews, updateMyReview } from "@/lib/api";
import { usePrivacyConfig } from "@/lib/privacyConfig";
import type {
  IdentityVisibility,
  MyReviewItem,
  ReviewVisibility,
} from "@/types/review_entry";

function getIdentityVisibilityOptions(minGroupSize: number): {
  value: IdentityVisibility;
  label: string;
  description: string;
}[] {
  return [
    {
      value: "public",
      label: "My individual public review (and aggregate totals)",
      description:
        "Shown on my public review card (when my review is public) and counted in college totals.",
    },
    {
      value: "aggregates_only",
      label: "Only in aggregate",
      description: `Counted in college-level totals once a group has at least ${minGroupSize} reviewers; never shown on my individual review.`,
    },
    {
      value: "private",
      label: "Do not share",
      description: "Not shown on my review or in public totals.",
    },
  ];
}

function getVisibilityOptions(minReviewsForScores: number): {
  value: ReviewVisibility;
  label: string;
  description: string;
}[] {
  return [
    {
      value: "public",
      label: "Public review + aggregate scores",
      description: `Included in school averages and eligible to appear as a review card (without individual star ratings) once the school reaches ${minReviewsForScores} reviews.`,
    },
    {
      value: "aggregates_only",
      label: "Aggregate scores only",
      description:
        "Included in school and category averages, but never shown as an individual review.",
    },
    {
      value: "withdrawn",
      label: "Hidden / withdrawn",
      description:
        "Hidden from public view immediately and excluded from averages on the next scheduled score refresh.",
    },
  ];
}

function moderationChip(review: MyReviewItem) {
  if (review.rejected) {
    return <Chip label="Removed by moderator" color="error" size="small" />;
  }
  if (!review.experience_text) {
    return <Chip label="Ratings only" size="small" variant="outlined" />;
  }
  if (review.show_experience) {
    return (
      <Chip label="Written review approved" color="success" size="small" />
    );
  }
  if (review.reviewed_by_mod) {
    return <Chip label="Written text not published" size="small" />;
  }
  return (
    <Chip
      label="Written review pending approval"
      color="warning"
      size="small"
    />
  );
}

export default function MyReviewsPage() {
  const privacyConfig = usePrivacyConfig();
  const visibilityOptions = getVisibilityOptions(
    privacyConfig.min_reviews_for_scores,
  );
  const identityVisibilityOptions = getIdentityVisibilityOptions(
    privacyConfig.min_reviews_for_identity_group,
  );
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [reviews, setReviews] = useState<MyReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MyReviewItem | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCheckingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setCheckingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadReviews = useCallback(async () => {
    setLoadingReviews(true);
    setError("");
    try {
      const data = await getMyReviews();
      setReviews(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your reviews.",
      );
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  useEffect(() => {
    if (session) {
      loadReviews();
    }
  }, [session, loadReviews]);

  const handleUpdate = async (
    reviewId: string,
    changes: {
      visibility?: ReviewVisibility;
      share_identities?: boolean;
      disability_visibility?: IdentityVisibility;
      other_identities_visibility?: IdentityVisibility;
    },
  ) => {
    if (busyId === reviewId) return;
    setBusyId(reviewId);
    setError("");
    setStatusMessage("");
    try {
      const updated = await updateMyReview(reviewId, changes);
      setReviews((prev) =>
        prev.map((item) => (item.id === reviewId ? updated : item)),
      );
      setStatusMessage("Sharing preference updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update review.");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || busyId) return;
    const id = deleteTarget.id;
    setBusyId(id);
    setError("");
    setStatusMessage("");
    try {
      await deleteMyReview(id);
      setReviews((prev) => prev.filter((item) => item.id !== id));
      setStatusMessage("Review permanently deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete review.");
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  };

  if (checkingAuth) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress aria-label="Checking sign-in status" />
      </Box>
    );
  }

  if (!session) {
    return <SignInPanel title="Sign in to manage your reviews" />;
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={3}>
        <Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 800, mb: 1 }}
          >
            My Reviews
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Control how each of your submitted reviews is shared, or permanently
            delete a review. Switching a review away from Public hides the
            individual review immediately; aggregate score and identity-total
            updates apply in batches of {privacyConfig.aggregate_batch_size} new
            changes or every {privacyConfig.aggregate_max_age_days} days to
            protect reviewer privacy.
          </Typography>
        </Box>

        {statusMessage && (
          <Alert
            severity="success"
            role="status"
            onClose={() => setStatusMessage("")}
          >
            {statusMessage}
          </Alert>
        )}

        {error && (
          <Alert severity="error" role="alert" onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {loadingReviews ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress aria-label="Loading your reviews" />
          </Box>
        ) : reviews.length === 0 ? (
          <Card variant="outlined">
            <CardContent sx={{ textAlign: "center", py: 5 }}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                You haven&rsquo;t submitted any reviews yet.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Share your experience to help future students learn about campus
                accessibility, safety, and inclusion.
              </Typography>
              <Button variant="contained" component={NextLink} href="/review">
                Write a Review
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Stack spacing={3}>
            {reviews.map((review) => {
              const isBusy = busyId === review.id;
              return (
                <Card key={review.id} variant="outlined" component="article">
                  <CardContent>
                    <Stack spacing={2.5}>
                      <Box
                        sx={{
                          display: "flex",
                          flexWrap: "wrap",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 1,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="h6"
                            component="h2"
                            sx={{ fontWeight: 700 }}
                          >
                            {review.college_name || review.college_slug}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Submitted {review.review_date}
                          </Typography>
                        </Box>
                        {moderationChip(review)}
                      </Box>

                      {review.experience_text && (
                        <Typography
                          variant="body2"
                          sx={{
                            bgcolor: "#F8F9FA",
                            p: 1.5,
                            borderRadius: 1,
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {review.experience_text}
                        </Typography>
                      )}

                      <FormControl component="fieldset" disabled={isBusy}>
                        <FormLabel
                          component="legend"
                          sx={{ fontWeight: 600, mb: 1 }}
                        >
                          Sharing preference
                        </FormLabel>
                        <RadioGroup
                          name={`visibility-${review.id}`}
                          value={review.visibility}
                          onChange={(e) =>
                            handleUpdate(review.id, {
                              visibility: e.target.value as ReviewVisibility,
                            })
                          }
                        >
                          {visibilityOptions.map((opt) => (
                            <FormControlLabel
                              key={opt.value}
                              value={opt.value}
                              sx={{ alignItems: "flex-start", mb: 1 }}
                              control={<Radio sx={{ mt: -0.5 }} />}
                              label={
                                <Box>
                                  <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 600 }}
                                  >
                                    {opt.label}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {opt.description}
                                  </Typography>
                                </Box>
                              }
                            />
                          ))}
                        </RadioGroup>
                      </FormControl>

                      <FormControl
                        component="fieldset"
                        disabled={isBusy || review.visibility === "withdrawn"}
                      >
                        <FormLabel
                          component="legend"
                          sx={{ fontWeight: 600, mb: 1 }}
                        >
                          Disability answers sharing
                        </FormLabel>
                        <RadioGroup
                          name={`disability-visibility-${review.id}`}
                          value={review.disability_visibility}
                          onChange={(e) =>
                            handleUpdate(review.id, {
                              disability_visibility: e.target
                                .value as IdentityVisibility,
                            })
                          }
                        >
                          {identityVisibilityOptions.map((opt) => (
                            <FormControlLabel
                              key={opt.value}
                              value={opt.value}
                              disabled={
                                isBusy ||
                                review.visibility === "withdrawn" ||
                                (opt.value === "public" &&
                                  review.visibility !== "public")
                              }
                              sx={{ alignItems: "flex-start", mb: 0.75 }}
                              control={<Radio size="small" sx={{ mt: -0.5 }} />}
                              label={
                                <Box>
                                  <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 600 }}
                                  >
                                    {opt.label}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {opt.description}
                                  </Typography>
                                </Box>
                              }
                            />
                          ))}
                        </RadioGroup>
                      </FormControl>

                      <FormControl
                        component="fieldset"
                        disabled={isBusy || review.visibility === "withdrawn"}
                      >
                        <FormLabel
                          component="legend"
                          sx={{ fontWeight: 600, mb: 1 }}
                        >
                          Other identities sharing (age, race/ethnicity, LGBTQ+,
                          first-gen)
                        </FormLabel>
                        <RadioGroup
                          name={`other-identities-visibility-${review.id}`}
                          value={review.other_identities_visibility}
                          onChange={(e) =>
                            handleUpdate(review.id, {
                              other_identities_visibility: e.target
                                .value as IdentityVisibility,
                            })
                          }
                        >
                          {identityVisibilityOptions.map((opt) => (
                            <FormControlLabel
                              key={opt.value}
                              value={opt.value}
                              disabled={
                                isBusy ||
                                review.visibility === "withdrawn" ||
                                (opt.value === "public" &&
                                  review.visibility !== "public")
                              }
                              sx={{ alignItems: "flex-start", mb: 0.75 }}
                              control={<Radio size="small" sx={{ mt: -0.5 }} />}
                              label={
                                <Box>
                                  <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 600 }}
                                  >
                                    {opt.label}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {opt.description}
                                  </Typography>
                                </Box>
                              }
                            />
                          ))}
                        </RadioGroup>
                      </FormControl>

                      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          disabled={isBusy}
                          aria-label={`Delete review permanently for ${review.college_name || review.college_slug}`}
                          onClick={() => setDeleteTarget(review)}
                        >
                          Delete review permanently
                        </Button>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              );
            })}
          </Stack>
        )}
      </Stack>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!busyId) setDeleteTarget(null);
        }}
        aria-labelledby="delete-review-title"
        aria-describedby="delete-review-description"
      >
        <DialogTitle id="delete-review-title">
          Delete this review permanently?
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-review-description">
            This permanently deletes your review for{" "}
            <strong>
              {deleteTarget?.college_name || deleteTarget?.college_slug}
            </strong>
            . This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            disabled={Boolean(busyId)}
            onClick={() => setDeleteTarget(null)}
          >
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={Boolean(busyId)}
            onClick={handleConfirmDelete}
          >
            Delete permanently
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
