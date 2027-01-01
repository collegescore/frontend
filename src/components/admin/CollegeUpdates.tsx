"use client";

import { useRef, useState } from "react";
import { Alert, Button, Paper, Stack, Typography } from "@mui/material";
import AdminPage from "@/components/admin/AdminPage";
import WaitingToggle from "@/components/admin/WaitingToggle";
import TextLink from "@/components/common/TextLink";
import {
  decideAccess,
  getAccessRequests,
  getCollegeUpdates,
  undoCollegeUpdate,
} from "@/lib/api";
import { useSignedInData } from "@/lib/useSignedInData";
import { DETAILS } from "@/lib/collegeDetails";

const load = async (decided: boolean) => {
  const [requests, updates] = await Promise.all([
    getAccessRequests(decided),
    getCollegeUpdates(),
  ]);
  return { requests, updates };
};

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  });

const describe = (value: unknown) =>
  Array.isArray(value)
    ? value.join("; ")
    : typeof value === "boolean"
      ? value
        ? "Yes"
        : "No"
      : `${value}`;

/** Administrators decide who can update a college, and can undo an update. */
export default function CollegeUpdates() {
  const [decided, setDecided] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { state, data, reload } = useSignedInData(load, false as boolean);

  const act = async (action: () => Promise<void>, done: string) => {
    setBusy(true);
    setError("");
    setAnnouncement("");
    try {
      await action();
      await reload(decided);
      setAnnouncement(done);
    } catch {
      setError("This was not saved. Please reload the page and try again.");
    }
    setBusy(false);
    // The button that was used may be gone
    headingRef.current?.focus();
  };

  return (
    <AdminPage
      title="College updates"
      path="/admin/colleges"
      state={state}
      announcement={announcement}
      headingRef={headingRef}
      onRetry={() => reload(decided)}
    >
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
        Who can update a college
      </Typography>
      <Typography sx={{ mb: 2 }}>
        Approve someone only if their email belongs to the college. Their
        updates appear on the site right away.
      </Typography>
      <WaitingToggle
        decided={decided}
        onChange={(value) => {
          setDecided(value);
          reload(value);
        }}
      />
      {data?.requests.length === 0 && (
        <Typography>
          {decided
            ? "Nobody has been decided yet."
            : "No requests are waiting."}
        </Typography>
      )}
      <Stack component="ul" spacing={2} sx={{ p: 0, listStyle: "none" }}>
        {data?.requests.map((request) => {
          const who = `${request.email} for ${request.college_slug}`;
          return (
            <Paper
              key={request.id}
              component="li"
              variant="outlined"
              sx={{ p: 2, overflowWrap: "anywhere" }}
            >
              <Typography fontWeight={700}>{request.email}</Typography>
              <Typography>
                {request.role},{" "}
                <TextLink
                  href={`/colleges/${encodeURIComponent(request.college_slug)}`}
                >
                  {request.college_slug}
                </TextLink>
              </Typography>
              {request.note && (
                <Typography sx={{ whiteSpace: "pre-wrap" }}>
                  {request.note}
                </Typography>
              )}
              <Typography color="text.secondary" sx={{ mb: 1 }}>
                Asked {formatDate(request.created_at)}
                {decided && `. Now ${request.status}.`}
              </Typography>
              <Stack direction="row" spacing={2}>
                {request.status !== "approved" && (
                  <Button
                    variant="contained"
                    disabled={busy}
                    aria-label={`Approve ${who}`}
                    onClick={() =>
                      act(() => decideAccess(request.id, true), "Approved.")
                    }
                  >
                    Approve
                  </Button>
                )}
                {request.status !== "declined" && (
                  <Button
                    variant="outlined"
                    disabled={busy}
                    aria-label={`${decided ? "Remove access" : "Decline"}: ${who}`}
                    onClick={() =>
                      act(() => decideAccess(request.id, false), "Declined.")
                    }
                  >
                    {decided ? "Remove access" : "Decline"}
                  </Button>
                )}
              </Stack>
            </Paper>
          );
        })}
      </Stack>

      <Typography variant="h5" component="h2" sx={{ mt: 5, mb: 1 }}>
        Latest updates
      </Typography>
      <Typography sx={{ mb: 2 }}>
        Undoing an update brings back what the site showed before it.
      </Typography>
      {data?.updates.length === 0 && (
        <Typography>No college has made an update yet.</Typography>
      )}
      <Stack component="ul" spacing={2} sx={{ p: 0, listStyle: "none" }}>
        {data?.updates.map((update) => {
          const filled = DETAILS.filter(
            ({ key }) => (update.data[key] ?? null) !== null,
          );
          return (
            <Paper
              key={update.id}
              component="li"
              variant="outlined"
              sx={{ p: 2, overflowWrap: "anywhere" }}
            >
              <Typography fontWeight={700}>
                <TextLink
                  href={`/colleges/${encodeURIComponent(update.college_slug)}`}
                >
                  {update.college_slug}
                </TextLink>
                , {formatDate(update.created_at)}
                {update.is_latest && " (shown now)"}
              </Typography>
              <Typography color="text.secondary">
                {update.undoes
                  ? "An administrator undid the update before this one"
                  : `By ${update.updated_by ?? "someone whose account is gone"}`}
              </Typography>
              {filled.map(({ key, label }) => (
                <Typography key={key}>
                  {label}: {describe(update.data[key])}
                </Typography>
              ))}
              {filled.length === 0 && (
                <Typography>
                  {Object.keys(update.data).length === 0
                    ? "Our other sources are shown."
                    : "Every detail was cleared."}
                </Typography>
              )}
              {update.is_latest && (
                <Button
                  variant="outlined"
                  sx={{ mt: 1 }}
                  disabled={busy}
                  aria-label={`Undo the latest update to ${update.college_slug}`}
                  onClick={() =>
                    act(() => undoCollegeUpdate(update.id), "Undone.")
                  }
                >
                  Undo
                </Button>
              )}
            </Paper>
          );
        })}
      </Stack>
    </AdminPage>
  );
}
