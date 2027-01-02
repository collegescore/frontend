"use client";

import { useState } from "react";
import { Alert, Portal, Snackbar, Tooltip } from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import BasicButton from "./BasicButton";
import { cardButton } from "./cardButton";
import TextLink from "./TextLink";
import { rememberReturnPath } from "@/lib/returnPath";
import { saveCollege, useSavedColleges } from "@/lib/savedColleges";
import type { SavedCollege } from "@/types/college";

interface SaveButtonProps {
  college: SavedCollege;
  /** Small is only a heart, for cards */
  size?: "small" | "medium";
}

/** Saves a college to the signed-in person's own list. Others are asked to sign in. */
export default function SaveButton({
  college,
  size = "medium",
}: SaveButtonProps) {
  const { status, colleges } = useSavedColleges();
  const [isBusy, setIsBusy] = useState(false);
  const [result, setResult] = useState<"saved" | "removed" | string>("");
  const isSaved = colleges.some((c) => c.slug === college.slug);
  const { slug, name, city, state } = college;

  const isSmall = size === "small";
  const look = {
    variant: "outlined" as const,
    sx: isSmall
      ? {
          ...cardButton,
          // Keeps the height of a button with words
          "&::after": { content: '"\\200b"' },
          "& .MuiButton-startIcon": { m: 0 },
        }
      : {},
  };

  if (status === "signed-out") {
    return (
      <Tooltip title={isSmall ? "Save (sign in first)" : ""}>
        <BasicButton
          {...look}
          text={isSmall ? "" : "Save"}
          href="/login"
          aria-label={`Save ${name} (sign in first)`}
          startIcon={<FavoriteBorderIcon aria-hidden="true" />}
          onClick={() =>
            rememberReturnPath(
              window.location.pathname + window.location.search,
            )
          }
        />
      </Tooltip>
    );
  }

  const handleClick = async () => {
    if (isBusy) return;
    setIsBusy(true);
    setResult("");
    try {
      await saveCollege({ slug, name, city, state }, !isSaved);
      setResult(isSaved ? "removed" : "saved");
    } catch (err) {
      setResult(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setIsBusy(false);
    }
  };
  // A button that is off can't have a tooltip
  const tip =
    !isSmall || status === "loading"
      ? ""
      : isSaved
        ? "Saved. Select to remove it."
        : "Save";
  const worked = result === "saved" || result === "removed";

  return (
    <>
      <Tooltip title={tip}>
        <BasicButton
          {...look}
          text={isSmall ? "" : isSaved ? "Saved" : "Save"}
          aria-label={
            isSaved ? `Saved ${name}. Select to remove it.` : `Save ${name}`
          }
          aria-pressed={isSaved}
          disabled={status === "loading"}
          startIcon={
            isSaved ? (
              <FavoriteIcon aria-hidden="true" />
            ) : (
              <FavoriteBorderIcon aria-hidden="true" />
            )
          }
          onClick={handleClick}
        />
      </Tooltip>
      {/* Cards cut off anything that is placed over them, so this goes outside */}
      <Portal>
        <Snackbar
          open={!!result}
          autoHideDuration={8000}
          onClose={(_event, reason) => reason !== "clickaway" && setResult("")}
        >
          <Alert
            severity={worked ? "success" : "error"}
            onClose={() => setResult("")}
          >
            {result === "saved" ? (
              <>
                {name} is saved.{" "}
                <TextLink href="/saved">See your saved colleges</TextLink>
              </>
            ) : result === "removed" ? (
              `${name} is no longer saved.`
            ) : (
              `${name} could not be changed. ${result}`
            )}
          </Alert>
        </Snackbar>
      </Portal>
    </>
  );
}
