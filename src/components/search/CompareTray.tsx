import { useRef } from "react";
import { Box, IconButton, Paper, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import BasicButton from "@/components/common/BasicButton";
import { compareHref, MAX_COMPARE } from "./CompareData";

interface CompareTrayProps {
  /** The colleges picked so far */
  picks: { slug: string; name: string }[];
  onRemove: (slug: string) => void;
}

/** Opens the comparison, or says what is needed first */
function CompareAction({ picks }: Pick<CompareTrayProps, "picks">) {
  return picks.length > 1 ? (
    <BasicButton
      text={`Compare ${picks.length} colleges`}
      href={compareHref(picks.map((pick) => pick.slug))}
      sx={{ px: 2 }}
    />
  ) : (
    <Typography>Pick at least one more to compare.</Typography>
  );
}

/** The colleges picked for comparison, shown above the filters. */
export function CompareBox({ picks, onRemove }: CompareTrayProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  return (
    <Paper
      component="section"
      aria-labelledby="compare-box-title"
      elevation={0}
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
      }}
    >
      <Typography
        ref={headingRef}
        tabIndex={-1}
        id="compare-box-title"
        variant="h6"
        component="h2"
        sx={{ mb: 1, fontWeight: 700 }}
      >
        Compare ({picks.length} of {MAX_COMPARE})
      </Typography>
      {picks.length === 0 ? (
        <Typography>
          Choose &ldquo;+&rdquo; (compare) on up to {MAX_COMPARE} colleges to
          see them side by side.
        </Typography>
      ) : (
        <>
          <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, mb: 2 }}>
            {picks.map(({ slug, name }) => (
              <Box
                key={slug}
                component="li"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Typography sx={{ fontWeight: 600, overflowWrap: "anywhere" }}>
                  {name}
                </Typography>
                <IconButton
                  onClick={() => {
                    onRemove(slug);
                    // This button is about to disappear
                    headingRef.current?.focus();
                  }}
                  aria-label={`Remove ${name} from comparison`}
                >
                  <CloseIcon fontSize="small" aria-hidden="true" />
                </IconButton>
              </Box>
            ))}
          </Box>
          <CompareAction picks={picks} />
        </>
      )}
    </Paper>
  );
}

/** Keeps the comparison in reach at the bottom of the screen. */
export function CompareBar({ picks }: Pick<CompareTrayProps, "picks">) {
  if (picks.length === 0) return null;
  return (
    <Paper
      component="section"
      aria-label="Your comparison"
      elevation={8}
      sx={{
        display: "flex",
        position: "sticky",
        bottom: 0,
        zIndex: "appBar",
        mt: 4,
        p: 1.5,
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1,
      }}
    >
      <Typography sx={{ fontWeight: 600 }}>
        {picks.length} of {MAX_COMPARE} selected
      </Typography>
      <CompareAction picks={picks} />
    </Paper>
  );
}
