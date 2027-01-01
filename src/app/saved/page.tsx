"use client";

import { useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  FormControlLabel,
  Typography,
} from "@mui/material";
import SignInPanel from "@/components/auth/SignInPanel";
import BasicButton from "@/components/common/BasicButton";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";
import TextLink from "@/components/common/TextLink";
import { compareHref, MAX_COMPARE } from "@/components/search/CompareData";
import { saveCollege, useSavedColleges } from "@/lib/savedColleges";
import type { SavedCollege } from "@/types/college";

export default function SavedPage() {
  const { status, colleges } = useSavedColleges();
  const [chosen, setChosen] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  if (status === "loading") {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress aria-label="Loading your saved colleges" />
      </Box>
    );
  }
  if (status === "signed-out") {
    return (
      <SignInPanel
        title="Sign in to see your saved colleges"
        description="Only you can see the colleges you save."
      />
    );
  }

  // Leaves out any that were removed after being chosen
  const toCompare = chosen.filter((slug) =>
    colleges.some((college) => college.slug === slug),
  );

  const handleRemove = async (college: SavedCollege) => {
    setError("");
    setAnnouncement("");
    try {
      await saveCollege(college, false);
      setAnnouncement(`${college.name} removed.`);
      // The button they used is gone
      headingRef.current?.focus();
    } catch {
      setError(`${college.name} could not be removed. Please try again.`);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 6, color: "text.primary" }}>
      <ScreenReaderAnnouncement message={announcement} />
      <Typography
        ref={headingRef}
        tabIndex={-1}
        variant="h4"
        component="h1"
        sx={{ fontWeight: 800, mb: 1, scrollMarginTop: 96 }}
      >
        Saved Colleges
      </Typography>
      <Typography sx={{ mb: 3 }}>
        Only you can see this list.
        {colleges.length > 1 &&
          ` Choose 2 or ${MAX_COMPARE} colleges to compare them.`}
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {status === "failed" ? (
        <Alert severity="error">
          Your saved colleges could not be loaded. Please reload the page to try
          again.
        </Alert>
      ) : colleges.length === 0 ? (
        <Typography>
          You have no saved colleges yet.{" "}
          <TextLink href="/search">Search for a college</TextLink>, then select
          Save.
        </Typography>
      ) : (
        <>
          <Box
            component="ul"
            aria-label="Saved colleges"
            sx={{ listStyle: "none", p: 0, m: 0 }}
          >
            {colleges.map((college) => {
              const isChosen = toCompare.includes(college.slug);
              return (
                <Box
                  component="li"
                  key={college.slug}
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                    py: 2,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Box>
                    <TextLink
                      href={`/colleges/${encodeURIComponent(college.slug)}`}
                    >
                      {college.name}
                    </TextLink>
                    <Typography variant="body2">
                      {[college.city, college.state].filter(Boolean).join(", ")}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    {colleges.length > 1 && (
                      <FormControlLabel
                        label="Compare"
                        control={
                          <Checkbox
                            checked={isChosen}
                            disabled={
                              !isChosen && toCompare.length >= MAX_COMPARE
                            }
                            slotProps={{
                              input: {
                                "aria-label": `Compare ${college.name}`,
                              },
                            }}
                            onChange={() =>
                              setChosen(
                                isChosen
                                  ? toCompare.filter((s) => s !== college.slug)
                                  : [...toCompare, college.slug],
                              )
                            }
                          />
                        }
                      />
                    )}
                    <Button
                      onClick={() => handleRemove(college)}
                      aria-label={`Remove ${college.name}`}
                    >
                      Remove
                    </Button>
                  </Box>
                </Box>
              );
            })}
          </Box>
          {toCompare.length > 1 && (
            <BasicButton
              text={`Compare ${toCompare.length} colleges`}
              href={compareHref(toCompare)}
              sx={{ mt: 3 }}
            />
          )}
        </>
      )}
    </Container>
  );
}
