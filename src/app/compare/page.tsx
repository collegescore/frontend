"use client";

import React, { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Box, CircularProgress, Container, Typography } from "@mui/material";
import NotFound from "../not-found";
import { FEATURE_FLAGS } from "@/config/flag";
import BasicButton from "@/components/common/BasicButton";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";
import CompareTable from "@/components/search/CompareTable";
import {
  compareHref,
  MAX_COMPARE,
  parseCompareSlugs,
  toCompareCollege,
} from "@/components/search/CompareData";
import { useColleges } from "@/lib/useColleges";

function CompareContent() {
  const searchParams = useSearchParams();
  const slugs = parseCompareSlugs(searchParams?.get("colleges"));
  const loaded = useColleges(slugs);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [removed, setRemoved] = useState("");

  const isLoading = slugs.some((slug) => loaded[slug] === undefined);
  const failed = slugs.filter((slug) => loaded[slug] === null);
  const colleges = slugs.flatMap((slug) => loaded[slug] ?? []);

  const handleRemove = (slug: string) => {
    setRemoved(`${loaded[slug]?.name ?? slug} removed.`);
    window.history.replaceState(
      null,
      "",
      compareHref(slugs.filter((other) => other !== slug)),
    );
    // The button they used is about to disappear
    headingRef.current?.focus();
  };

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography
        ref={headingRef}
        tabIndex={-1}
        variant="h4"
        component="h1"
        sx={{ mb: 2, fontWeight: 700, scrollMarginTop: 96 }}
      >
        Compare colleges
      </Typography>
      <ScreenReaderAnnouncement
        message={
          isLoading
            ? "Loading colleges."
            : removed ||
              (colleges.length > 0
                ? `Comparing ${colleges.map((c) => c.name).join(", ")}.`
                : "")
        }
      />

      <Typography sx={{ mb: 2 }}>
        {slugs.length === 0
          ? `Search for colleges, then choose “+” (compare) on up to ${MAX_COMPARE} of them.`
          : "To share or save this comparison, copy this page's web address."}
      </Typography>
      <BasicButton
        text={slugs.length === 0 ? "Search colleges" : "Change colleges"}
        variant="outlined"
        href={
          slugs.length === 0
            ? "/search"
            : `/search?${new URLSearchParams({ compare: slugs.join(",") })}`
        }
      />

      {failed.length > 0 && (
        <Typography role="alert" sx={{ mt: 3, fontWeight: 600 }}>
          We couldn&apos;t load {failed.join(", ")}. Reload the page to try
          again.
        </Typography>
      )}
      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress aria-label="Loading colleges" />
        </Box>
      ) : (
        colleges.length > 0 && (
          <CompareTable
            colleges={colleges.map(toCompareCollege)}
            onRemove={handleRemove}
          />
        )
      )}
    </Container>
  );
}

export default function ComparePage() {
  if (!FEATURE_FLAGS.isSearchEnabled) return <NotFound />;
  return (
    <Suspense fallback={null}>
      <CompareContent />
    </Suspense>
  );
}
