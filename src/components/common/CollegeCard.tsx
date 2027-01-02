import React from "react";
import NextLink from "next/link";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Link as MuiLink,
} from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import BasicButton from "./BasicButton";
import { College } from "@/types/college";
import type { SearchFilters } from "@/types/search_filters";
import RatingsSection from "./RatingsSection";
import AddReviewButton from "./AddReviewButton";
import SaveButton from "./SaveButton";
import { cardButton, WideOnly } from "./cardButton";
import CampusLinks from "./CampusLinks";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { useUserPreferences, type CardDetailKey } from "@/lib/userPreferences";
import {
  getAccessibilityHighlights,
  getCampusMeta,
  getDiversitySummary,
  getQuickMetrics,
} from "./collegeCardData";

type CollegeCardProps = {
  college: College;
  variant?: "card" | "hero";
  showHover?: boolean;
  onCompareToggle?: (college: College) => void;
  isSelected?: boolean;
  isCompareDisabled?: boolean;
  activeFilters?: Partial<SearchFilters>;
};

/**College Card component can have varients for cards or make the card into a hero for the college page */
const CollegeCard = (props: CollegeCardProps) => {
  const {
    college,
    variant = "card",
    showHover = variant === "card",
    onCompareToggle,
    isSelected = false,
    isCompareDisabled = false,
    activeFilters,
  } = props;

  const isCard = variant === "card";
  const reviewCount =
    typeof college.num_reviews === "number" ? college.num_reviews : null;
  const hasRatings = Boolean(
    college.ratings?.a11y_overall ||
    college.ratings?.safety_overall ||
    college.ratings?.inclusivity_overall,
  );

  const { preferences } = useUserPreferences();
  const hiddenDetails = preferences.hiddenCardDetails;
  const campusMeta = isCard ? getCampusMeta(college) : null;
  const highlights = isCard
    ? getAccessibilityHighlights(college, activeFilters, 3)
    : null;
  const quickMetrics = isCard
    ? getQuickMetrics(college).filter(
        (m) => !hiddenDetails.includes(m.key as CardDetailKey),
      )
    : [];
  const diversity =
    isCard && !hiddenDetails.includes("ethnicity")
      ? getDiversitySummary(college)
      : null;
  const hasCardDetails = Boolean(
    (highlights && highlights.visible.length > 0) ||
    quickMetrics.length > 0 ||
    diversity,
  );
  const campusVisualText = campusMeta ? campusMeta.visualParts.join(" · ") : "";

  return (
    <Card
      component={variant === "hero" ? "section" : "article"}
      sx={{
        width: "100%",
        position: isCard ? "relative" : undefined,
        cursor: isCard ? "pointer" : undefined,
        borderRadius: variant === "hero" ? 2 : 4,
        overflow: "hidden",
        boxShadow: isSelected ? 4 : 2,
        height: isCard ? "100%" : "auto",
        display: "flex",
        flexDirection: "column",
        borderLeft: isCard
          ? `6px solid ${college.brand_color || "#9C27B0"}`
          : "none",
        ...(showHover && {
          transition: "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
          "&:hover": {
            boxShadow: 6,
            transform: "translateY(-4px)",
          },
          "&:hover .college-card-title": {
            textDecoration: "underline",
          },
        }),
      }}
    >
      {/* Color accent bar for hero variant */}
      {variant === "hero" && (
        <Box
          sx={{
            height: 4,
            bgcolor: college.brand_color || "#9C27B0",
            width: "100%",
          }}
        />
      )}

      <CardContent
        sx={{
          p: isCard ? 2 : 3,
          "&:last-child": { pb: isCard ? 2 : 3 },
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* header section with the college name and location / campus facts */}
        <Box
          component="header"
          sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant={isCard ? "h6" : "h5"}
              component={variant === "hero" ? "h1" : "h3"}
              sx={{
                fontWeight: isCard ? 700 : 800,
                color: "text.primary",
                mb: 0.25,
                fontSize: isCard ? "1rem" : undefined,
                lineHeight: isCard ? 1.25 : undefined,
              }}
            >
              {isCard ? (
                <MuiLink
                  component={NextLink}
                  href={`/colleges/${college.slug}`}
                  underline="hover"
                  color="inherit"
                  className="college-card-title"
                  sx={{
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      inset: 0,
                      zIndex: 1,
                    },
                    "&:focus-visible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: "2px",
                      borderRadius: 0.5,
                    },
                  }}
                >
                  {college.name}
                </MuiLink>
              ) : (
                college.name
              )}
            </Typography>
            {isCard ? (
              campusMeta &&
              campusMeta.visualParts.length > 0 && (
                <Typography
                  variant="caption"
                  component="p"
                  color="text.secondary"
                  sx={{
                    fontWeight: 550,
                    fontSize: "0.8125rem",
                    lineHeight: 1.35,
                  }}
                >
                  {campusVisualText === campusMeta.accessibleText ? (
                    campusVisualText
                  ) : (
                    <>
                      <Box component="span" sx={visuallyHidden}>
                        {campusMeta.accessibleText}
                      </Box>
                      <Box component="span" aria-hidden="true">
                        {campusVisualText}
                      </Box>
                    </>
                  )}
                </Typography>
              )
            ) : (
              <>
                <Typography
                  variant="body2"
                  component="p"
                  color="text.secondary"
                  sx={{ fontWeight: 550, mb: 0.25 }}
                >
                  {college.city}, {college.state}
                </Typography>
                {college.university_type && (
                  <Typography
                    variant="caption"
                    component="p"
                    color="text.secondary"
                    sx={{
                      fontStyle: "italic",
                      fontSize: "0.875rem",
                    }}
                  >
                    {college.university_type}
                  </Typography>
                )}
                {(() => {
                  const summary = college.university_summary;
                  const heroStats = [
                    summary?.total_enrollment
                      ? {
                          label: "Total Enrollment",
                          value: summary.total_enrollment.toLocaleString(),
                        }
                      : null,
                    summary?.undergrad_enrollment
                      ? {
                          label: "Undergraduates",
                          value: summary.undergrad_enrollment.toLocaleString(),
                        }
                      : null,
                    summary?.school_type
                      ? { label: "School Type", value: summary.school_type }
                      : null,
                    summary?.school_ownership
                      ? { label: "Ownership", value: summary.school_ownership }
                      : null,
                  ].filter(Boolean) as { label: string; value: string }[];
                  const designations = [
                    college.hbcu && "HBCU",
                    college.his && "HSI",
                    college.tribal && "Tribal College",
                    college.aanapii && "AANAPII",
                    college.pbi && "PBI",
                    college.annhi && "ANNHI",
                    college.nanti && "NANTI",
                    college.women_only && "Women's College",
                    college.men_only && "Men's College",
                  ].filter(Boolean) as string[];
                  if (heroStats.length === 0 && designations.length === 0)
                    return null;
                  return (
                    <Box
                      component="ul"
                      role="list"
                      aria-label="Campus overview"
                      sx={{
                        listStyle: "none",
                        p: 0,
                        m: 0,
                        mt: 1,
                        display: "flex",
                        flexWrap: "wrap",
                        columnGap: 2.5,
                        rowGap: 0.5,
                        alignItems: "center",
                      }}
                    >
                      {heroStats.map((stat) => (
                        <Box
                          component="li"
                          role="listitem"
                          key={stat.label}
                          sx={{ fontSize: "0.875rem", color: "text.secondary" }}
                        >
                          {stat.label}:{" "}
                          <Box
                            component="span"
                            sx={{ fontWeight: 700, color: "text.primary" }}
                          >
                            {stat.value}
                          </Box>
                        </Box>
                      ))}
                      {designations.map((label) => (
                        <Box
                          component="li"
                          role="listitem"
                          key={label}
                          sx={{
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            px: 0.85,
                            py: 0.2,
                            borderRadius: 1.5,
                            bgcolor: "#EDF2F7",
                            color: "text.primary",
                            border: "1px solid #CBD5E1",
                          }}
                        >
                          {label}
                        </Box>
                      ))}
                    </Box>
                  );
                })()}
              </>
            )}
          </Box>
          {isCard && <CampusLinks college={college} variant="icons" />}
        </Box>
        {!isCard && (
          <CampusLinks college={college} variant="buttons">
            <AddReviewButton schoolSlug={college.slug} />
            <SaveButton college={college} />
          </CampusLinks>
        )}

        {/* Card-only compact details: accessibility badges, metrics, diversity bar */}
        {isCard && hasCardDetails && (
          <Box
            sx={{ display: "flex", flexDirection: "column", gap: 0.75, mt: 1 }}
          >
            {highlights && highlights.visible.length > 0 && (
              <Box>
                <Box component="span" sx={visuallyHidden}>
                  Accessibility features:{" "}
                  {highlights.allAccessibleLabels.join(", ")}
                </Box>
                <Box
                  aria-hidden="true"
                  sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}
                >
                  {highlights.visible.map((badge) => (
                    <Box
                      key={badge.key}
                      component="span"
                      sx={{
                        fontSize: "0.75rem",
                        lineHeight: 1.3,
                        px: 0.85,
                        py: 0.2,
                        borderRadius: 1.5,
                        fontWeight: badge.matched ? 600 : 500,
                        bgcolor: badge.matched ? "primary.main" : "#EDF2F7",
                        color: badge.matched ? "common.white" : "text.primary",
                        border: "1px solid",
                        borderColor: badge.matched ? "primary.main" : "#CBD5E1",
                      }}
                    >
                      {badge.label}
                    </Box>
                  ))}
                  {highlights.overflowCount > 0 && (
                    <Box
                      component="span"
                      sx={{
                        fontSize: "0.75rem",
                        lineHeight: 1.3,
                        px: 0.75,
                        py: 0.2,
                        borderRadius: 1.5,
                        color: "text.secondary",
                        bgcolor: "grayscale.light",
                      }}
                    >
                      +{highlights.overflowCount}
                    </Box>
                  )}
                </Box>
              </Box>
            )}

            {quickMetrics.length > 0 && (
              <Typography
                variant="caption"
                component="p"
                color="text.secondary"
                sx={{ fontSize: "0.8125rem", lineHeight: 1.3 }}
              >
                <Box component="span" sx={visuallyHidden}>
                  {quickMetrics.map((m) => m.accessible).join(". ")}
                </Box>
                <Box component="span" aria-hidden="true">
                  {quickMetrics.map((m) => m.visual).join(" · ")}
                </Box>
              </Typography>
            )}

            {diversity && (
              <Box>
                <Box component="span" sx={visuallyHidden}>
                  {diversity.accessibleSummary}
                </Box>
                <Box
                  aria-hidden="true"
                  sx={{
                    display: "flex",
                    height: 6,
                    width: "100%",
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: "#EEEEEE",
                  }}
                >
                  {diversity.segments.map((seg) => (
                    <Box
                      key={seg.key}
                      sx={{
                        width: `${seg.value}%`,
                        bgcolor: seg.color,
                        height: "100%",
                      }}
                    />
                  ))}
                  {diversity.notReported >= 0.5 && (
                    <Box
                      sx={{
                        width: `${diversity.notReported}%`,
                        bgcolor: "#D6D6D6",
                        height: "100%",
                      }}
                    />
                  )}
                </Box>
                <Typography
                  variant="caption"
                  component="p"
                  aria-hidden="true"
                  color="text.secondary"
                  sx={{ fontSize: "0.75rem", lineHeight: 1.3, mt: 0.35 }}
                >
                  {diversity.visualSummary}
                </Typography>
              </Box>
            )}
          </Box>
        )}

        {/* Ratings Section */}
        {hasRatings && (
          <Box sx={{ mt: 1 }}>
            <RatingsSection
              ratings={college.ratings || {}}
              categoryRatings={college.category_rating_averages}
              variant={variant === "hero" ? "full" : "card"}
              college={college}
            />
          </Box>
        )}

        {/* Footer with reviews count / empty rating status and actions */}
        {isCard && (
          <Box
            component="footer"
            sx={{
              mt: "auto",
              pt: 1.25,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", fontSize: "0.8125rem" }}
            >
              {reviewCount !== null && reviewCount > 0
                ? `${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`
                : hasRatings
                  ? "Rated"
                  : "No ratings yet"}
            </Typography>

            <Box
              sx={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "flex-end",
                gap: 0.75,
                ml: "auto",
              }}
            >
              <AddReviewButton
                text={<WideOnly>Rate</WideOnly>}
                ariaLabel={`Rate ${college.name}`}
                startIcon={<StarBorderIcon aria-hidden="true" />}
                variant="outlined"
                schoolSlug={college.slug}
                sx={cardButton}
              />
              <SaveButton college={college} size="small" />
              {onCompareToggle && (
                <BasicButton
                  text={
                    <>
                      {isSelected ? "✓" : "+"}
                      <WideOnly>&nbsp;Compare</WideOnly>
                    </>
                  }
                  onClick={() => onCompareToggle(college)}
                  disabled={!isSelected && isCompareDisabled}
                  // aria-pressed says whether it is selected
                  ariaLabel={`Compare ${college.name}`}
                  aria-pressed={isSelected}
                  sx={{
                    ...cardButton,
                    bgcolor: isSelected ? "primary.main" : "inherit",
                    color: isSelected ? "white" : "primary.main",
                    border: "1px solid",
                    borderColor: "primary.main",
                  }}
                />
              )}
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default CollegeCard;
