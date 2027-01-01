import type { ReactNode } from "react";
import NextLink from "next/link";
import { Box, Typography } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { StarRatingLabelBox } from "./StarRatingLabelBox";
import { Ratings } from "@/types/ratings";
import { CategoryRatingAverage } from "@/types/college";
import CategoryRatingsOverview from "../college/CategoryRatingsOverview";

interface RatingsSectionProps {
  ratings: Ratings;
  categoryRatings?: Record<string, CategoryRatingAverage>;
  variant?: "compact" | "full" | "card";
  /** With this, the ratings are a link to the review form for that college */
  college?: { slug: string; name: string };
}

const RatingLink = ({
  college,
  showText,
  children,
}: {
  college?: { slug: string; name: string };
  showText: boolean;
  children: ReactNode;
}) =>
  college ? (
    <Box
      component={NextLink}
      href={`/review/${encodeURIComponent(college.slug)}`}
      sx={{
        display: "block",
        // Above the link that covers the whole card
        position: "relative",
        zIndex: 2,
        borderRadius: 2,
        color: "inherit",
        textDecoration: "none",
        "&:hover": { bgcolor: "action.hover" },
        "&:focus-visible": {
          outline: "2px solid",
          outlineColor: "primary.main",
          outlineOffset: "2px",
        },
      }}
    >
      {children}
      <Typography
        component="span"
        variant="body2"
        sx={
          showText
            ? {
                display: "block",
                mt: 1,
                textAlign: "center",
                fontWeight: 600,
                color: "primary.main",
                textDecoration: "underline",
              }
            : visuallyHidden
        }
      >
        Add your rating
        <Box component="span" sx={visuallyHidden}>
          {` for ${college.name}`}
        </Box>
      </Typography>
    </Box>
  ) : (
    children
  );

const RatingsSection = (props: RatingsSectionProps) => {
  const { ratings, categoryRatings, variant = "compact", college } = props;
  const overall = [
    { label: "Accessibility", rating: ratings.a11y_overall },
    { label: "Safety", rating: ratings.safety_overall },
    { label: "Inclusivity", rating: ratings.inclusivity_overall },
  ];

  // Ratings start at 1, so an empty one means that nobody has rated it
  if (!overall.some(({ rating }) => rating)) {
    if (variant === "card") return null;
    return (
      <Box sx={{ bgcolor: "grayscale.light", borderRadius: 3, p: 2, my: 2 }}>
        <RatingLink college={college} showText>
          <Typography sx={{ color: "text.secondary", textAlign: "center" }}>
            No ratings yet
          </Typography>
        </RatingLink>
      </Box>
    );
  }

  const isCard = variant === "card";

  return (
    <Box>
      <Box
        sx={{
          bgcolor: "grayscale.light", // Light gray background for the ratings section
          borderRadius: isCard ? 2 : 3, // Rounded corners for the gray box
          p: isCard ? 1 : 2, // Padding inside the gray box
          my: isCard ? 0 : 2, // Margin top/bottom to separate from header/footer
        }}
      >
        {/* Plain layout box (no list or group), so screen readers just read
            each rating once, e.g. "3.67 out of 5, Accessibility" */}
        <RatingLink college={college} showText={!isCard}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: isCard ? 0.5 : 1,
            }}
          >
            {overall.map(({ label, rating }) => (
              <StarRatingLabelBox key={label} rating={rating} label={label} />
            ))}
          </Box>
        </RatingLink>

        {/* Category Ratings Overview - only show in full variant */}
        {variant === "full" && categoryRatings && (
          <Box sx={{ mt: 2 }}>
            <CategoryRatingsOverview categoryRatings={categoryRatings} />
          </Box>
        )}
      </Box>
      {!isCard && (
        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
            display: "block",
            mt: 1,
            fontStyle: "italic",
          }}
        >
          Based on community reviews
        </Typography>
      )}
    </Box>
  );
};
export default RatingsSection;
