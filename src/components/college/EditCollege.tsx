"use client";

import { useRef, useState } from "react";
import { Alert, Box, Button, Container, Typography } from "@mui/material";
import SignInPanel from "@/components/auth/SignInPanel";
import AccessRequestForm from "@/components/college/AccessRequestForm";
import CollegeDetailsForm from "@/components/college/CollegeDetailsForm";
import TextLink from "@/components/common/TextLink";
import { SITE } from "@/config/site";
import { getCollege, getCollegeAccess } from "@/lib/api";
import { useSignedInData } from "@/lib/useSignedInData";
import type { College } from "@/types/college";

const load = async (slug: string) => {
  const [status, college] = await Promise.all([
    getCollegeAccess(slug),
    getCollege(encodeURIComponent(slug)) as Promise<College>,
  ]);
  return { status, college };
};

/** Where college staff ask to update their college, and update it once approved. */
export default function EditCollege({ slug }: { slug: string }) {
  const { state, data, setData, reload } = useSignedInData(load, slug);
  const [saved, setSaved] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  if (state === "signed-out") {
    return (
      <SignInPanel
        title="Sign in to update your college"
        description="Use your college email address, so that we can tell that you work there."
      />
    );
  }

  const collegeLink = (
    <TextLink href={`/colleges/${encodeURIComponent(slug)}`}>
      {data?.college.name ?? "the college page"}
    </TextLink>
  );
  const status = data?.status;

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Typography
        ref={headingRef}
        tabIndex={-1}
        variant="h3"
        component="h1"
        sx={{ fontWeight: 700, mb: 2 }}
      >
        Update college information
      </Typography>
      {state === "loading" && <Box role="status">Loading...</Box>}
      {(state === "failed" || state === "forbidden") && (
        <Alert severity="error">
          This page could not be loaded.{" "}
          <Button
            color="inherit"
            sx={{ textDecoration: "underline" }}
            onClick={() => reload(slug)}
          >
            Try again
          </Button>
        </Alert>
      )}

      {data && state === "ready" && (
        <>
          {status === "none" && (
            <>
              <Typography sx={{ mb: 3 }}>
                If you work at {collegeLink}, you can ask to keep its
                accessibility information up to date. You will not be able to
                change reviews or ratings.
              </Typography>
              <AccessRequestForm
                slug={slug}
                onSent={(next) => {
                  setData({ ...data, status: next });
                  headingRef.current?.focus();
                }}
              />
            </>
          )}
          {status === "pending" && (
            <Alert severity="info">
              We have your request to update {collegeLink}. Once we approve it,
              you can come back to this page to make changes. Questions? Email{" "}
              <TextLink href={`mailto:${SITE.contactEmail}`}>
                {SITE.contactEmail}
              </TextLink>
              .
            </Alert>
          )}
          {status === "declined" && (
            <Alert severity="warning">
              This account cannot update {collegeLink}. If you think that is a
              mistake, email{" "}
              <TextLink href={`mailto:${SITE.contactEmail}`}>
                {SITE.contactEmail}
              </TextLink>
              .
            </Alert>
          )}
          {status === "approved" && saved && (
            <Alert severity="success">
              Saved. Your changes are on the page for {collegeLink}.{" "}
              <Button
                color="inherit"
                sx={{ textDecoration: "underline" }}
                onClick={() => {
                  setSaved(false);
                  reload(slug);
                }}
              >
                Make another change
              </Button>
            </Alert>
          )}
          {status === "approved" && !saved && (
            <>
              <Typography sx={{ mb: 3 }}>
                This is what College Score shows for {collegeLink} now. Please
                check all of it, because saving marks everything as provided by
                the college today. Anything you leave empty will not be shown.
              </Typography>
              <CollegeDetailsForm
                slug={slug}
                info={data.college.accessibility_info ?? {}}
                onSaved={() => {
                  setSaved(true);
                  headingRef.current?.focus();
                }}
              />
            </>
          )}
        </>
      )}
    </Container>
  );
}
