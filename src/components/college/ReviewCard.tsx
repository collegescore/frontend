import React from "react";
import { Card, Typography, Box, Stack, Rating, Chip } from "@mui/material";
import { ReviewEntry } from "@/types/review_entry";
import { visuallyHidden } from "@mui/utils";

interface ReviewCardProps {
  review: ReviewEntry;
}

/**
 * Formats years into a readable string
 * e.g., "2020-2024" or "2022-present"
 */
const formatAttendanceYears = (
  startYear?: number | null,
  endYear?: number | null,
): string => {
  if (!startYear && !endYear) return "";
  if (startYear && !endYear) return `${startYear}-present`;
  if (startYear && endYear) return `${startYear}-${endYear}`;
  return "";
};

/**
 * Screen reader version of the years: "2022 to 2026" / "2022 to present"
 * (screen readers read "2022-2026" as "2022 minus 2026" or run it together)
 */
const spokenAttendanceYears = (text: string): string =>
  text.replace("-", " to ");

/**
 * Turns "2025-01-15" into "January 15, 2025" or "2025-01" into "January 2025" for screen readers.
 * Builds the date from its parts so it isn't shifted a day by time zones.
 */
const spokenDate = (date?: string): string => {
  if (!date) return "";
  const fullMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (fullMatch) {
    const [, y, m, d] = fullMatch;
    return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString(
      "en-US",
      { year: "numeric", month: "long", day: "numeric" },
    );
  }
  const monthMatch = /^(\d{4})-(\d{2})$/.exec(date);
  if (monthMatch) {
    const [, y, m] = monthMatch;
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
  }
  return date;
};

/**
 * "4 out of 5 stars" / "1 out of 5 stars"
 */
const spokenStars = (value: number): string =>
  `${Number.isInteger(value) ? value : value.toFixed(1)} out of 5 stars`;

/**
 * Format relationship to university for display
 */
const formatRelationship = (rel?: string): string => {
  if (!rel) return "";
  const map: Record<string, string> = {
    current_student: "Current Student",
    former_student: "Former Student",
    alumni: "Alumni",
    faculty: "Faculty",
    staff: "Staff",
    other: "Other",
    campus_community_member: "Campus Community Member",
  };
  return map[rel] || rel;
};

/**
 * Get color for each topic for visual differentiation
 */
const getTopicColor = (
  topic: string,
): { bg: string; text: string; border: string } => {
  const colorMap: Record<string, { bg: string; text: string; border: string }> =
    {
      disability_services: {
        bg: "#E8F5E9",
        text: "#1B5E20",
        border: "#4CAF50",
      },
      physical_accessibility: {
        bg: "#E3F2FD",
        text: "#0D47A1",
        border: "#2196F3",
      },
      housing: { bg: "#FCE4EC", text: "#880E4F", border: "#E91E63" },
      transportation: { bg: "#FFF3E0", text: "#9A3412", border: "#FF9800" },
      lgbtq_inclusion: { bg: "#F3E5F5", text: "#4A148C", border: "#9C27B0" },
      safety: { bg: "#FFEBEE", text: "#B71C1C", border: "#F44336" },
      academic_accommodations: {
        bg: "#E0F2F1",
        text: "#004D40",
        border: "#009688",
      },
      academic_accomodations: {
        bg: "#E0F2F1",
        text: "#004D40",
        border: "#009688",
      },
      campus_culture: { bg: "#FFF8E1", text: "#7C5800", border: "#FBC02D" },
    };
  const normalized = topic
    .toLowerCase()
    .replace(/\+/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return (
    colorMap[topic] ||
    colorMap[normalized] || {
      bg: "#F5F5F5",
      text: "#424242",
      border: "#BDBDBD",
    }
  );
};

/**
 * Format category label from snake_case
 */
const formatCategoryLabel = (key: string): string => {
  const labelMap: Record<string, string> = {
    disability_services: "Disability Services",
    academic_accommodations: "Academic Accommodations",
    academic_accomodations: "Academic Accommodations",
    physical_accessibility: "Physical Accessibility",
    accessible_housing: "Accessible Housing",
    transportation: "Transportation",
    digital_accessibility: "Digital Accessibility",
    lgbtq_inclusion: "LGBTQ+ Inclusion",
    racial_cultural_inclusion: "Racial & Cultural Inclusion",
    religious_tolerance: "Religious Tolerance",
    campus_diversity: "Campus Diversity",
    peer_support: "Peer Support",
    liberal_climate: "Liberal Climate",
  };
  return labelMap[key] || key;
};

const ReviewCard = ({ review }: ReviewCardProps) => {
  const attendanceYears = formatAttendanceYears(
    review.attendance_start_year,
    review.attendance_end_year,
  );
  const attendanceDisplay = review.attendance_recency || attendanceYears;
  const isCoarsenedAttendance = Boolean(review.attendance_recency);

  // Filter out null/undefined/empty reviewer context fields
  const reviewerContextItems = review.reviewer_context
    ? Object.entries(review.reviewer_context).filter(
        ([, value]) =>
          value !== null &&
          value !== undefined &&
          value !== "" &&
          (!Array.isArray(value) || value.length > 0),
      )
    : [];

  return (
    <Card
      component="article"
      variant="outlined"
      sx={{
        width: "100%",
        borderRadius: 2,
        overflow: "hidden",
        height: "100%",
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        border: "1px solid #E0E0E0",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
      }}
    >
      {/* LEFT SIDEBAR: Reviewer Profile */}
      <Box
        sx={{
          width: { xs: "100%", sm: "280px" },
          bgcolor: "#F8F9FA",
          p: 2.5,
          borderRight: { xs: "none", sm: "1px solid #E0E0E0" },
          borderBottom: { xs: "1px solid #E0E0E0", sm: "none" },
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Relationship & Years */}
        {review.relationship_to_university && (
          <Box sx={{ mb: 2.5 }}>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                display: "block",
                mb: 0.5,
              }}
            >
              Status
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                fontWeight: 600,
                mb: 0.5,
              }}
            >
              {formatRelationship(review.relationship_to_university)}
            </Typography>
            {attendanceDisplay && (
              <Box>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    display: "block",
                    mb: 0.25,
                    fontSize: "0.875rem",
                  }}
                >
                  {isCoarsenedAttendance ? "Attendance" : "Years Attended"}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.primary",
                    fontWeight: 600,
                  }}
                >
                  {isCoarsenedAttendance ? (
                    attendanceDisplay
                  ) : (
                    <>
                      <span aria-hidden="true">{attendanceDisplay}</span>
                      <Box component="span" sx={visuallyHidden}>
                        {spokenAttendanceYears(attendanceDisplay)}
                      </Box>
                    </>
                  )}
                </Typography>
              </Box>
            )}
          </Box>
        )}

        {/* Reviewer Demographics */}
        {reviewerContextItems.length > 0 && (
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                display: "block",
                mb: 1,
              }}
            >
              About This Reviewer
            </Typography>
            <Stack spacing={1}>
              {reviewerContextItems.map(([key, value]) => {
                let displayLabel = "";
                let displayValue = value;

                switch (key) {
                  case "age_category":
                    displayLabel = "Age";
                    break;
                  case "race_ethnicity":
                    displayLabel = "Background";
                    break;
                  case "first_generation_student":
                    displayLabel = "First-Gen";
                    displayValue =
                      value === "yes" ||
                      value === true ||
                      value === "Yes" ||
                      value === "true"
                        ? "Yes"
                        : "No";
                    break;
                  case "use_a11y_services":
                    displayLabel = "Used Accessibility Services";
                    displayValue =
                      value === "yes" ||
                      value === true ||
                      value === "Yes" ||
                      value === "true"
                        ? "Yes"
                        : "No";
                    break;
                  case "is_disabled":
                    displayLabel = "Identifies as Disabled";
                    displayValue =
                      value === "yes" ||
                      value === true ||
                      value === "Yes" ||
                      value === "true"
                        ? "Yes"
                        : "No";
                    break;
                  case "disability_categories":
                    displayLabel = "Disability / Access Perspective";
                    break;
                  case "disability_identity":
                    displayLabel = "Disability Identity";
                    break;
                  case "is_lgbtq":
                    displayLabel = "Identifies as LGBTQ+";
                    displayValue =
                      value === "yes" ||
                      value === true ||
                      value === "Yes" ||
                      value === "true"
                        ? "Yes"
                        : "No";
                    break;
                  case "lgbtq_identity":
                    displayLabel = "LGBTQ+ Identity";
                    break;
                  case "race_ethnicity_text":
                    displayLabel = "Self-Described Background";
                    break;
                }

                if (!displayLabel) return null;

                return (
                  <Box key={key}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 500,
                        fontSize: "0.875rem",
                      }}
                    >
                      {displayLabel}
                    </Typography>
                    {Array.isArray(displayValue) ? (
                      <Box
                        sx={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 0.5,
                          mt: 0.5,
                        }}
                      >
                        {displayValue.map((item) => (
                          <Chip
                            key={String(item)}
                            label={String(item)}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: "0.75rem" }}
                          />
                        ))}
                      </Box>
                    ) : (
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.primary",
                          fontWeight: 600,
                          display: "block",
                        }}
                      >
                        {displayValue}
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Stack>
          </Box>
        )}

        {/* Legacy identity tags (shown for older reviews when reviewer_context is absent) */}
        {reviewerContextItems.length === 0 &&
          review.identities &&
          review.identities.length > 0 && (
            <Box sx={{ mb: 2.5 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  display: "block",
                  mb: 1,
                }}
              >
                About This Reviewer
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {review.identities.map((identity) => (
                  <Chip
                    key={identity}
                    label={identity}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: "0.8125rem" }}
                  />
                ))}
              </Box>
            </Box>
          )}

        {/* Review Date */}
        <Box sx={{ mt: "auto", pt: 2, borderTop: "1px solid #E0E0E0" }}>
          <Typography
            variant="caption"
            component="time"
            dateTime={review.review_date}
            sx={{
              color: "text.secondary",
            }}
          >
            <span aria-hidden="true">
              {/^\d{4}-\d{2}$/.test(review.review_date)
                ? spokenDate(review.review_date)
                : review.review_date}
            </span>
            <Box component="span" sx={visuallyHidden}>
              {`Reviewed in ${spokenDate(review.review_date)}`}
            </Box>
          </Typography>
        </Box>
      </Box>

      {/* RIGHT CONTENT: Review Details */}
      <Box
        sx={{
          flex: 1,
          p: 3,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Overall Ratings (omitted on public review cards to protect aggregates-only reviewers) */}
        {review.ratings &&
          Object.values(review.ratings).some(
            (v) => typeof v === "number" && v > 0,
          ) && (
            <Box sx={{ mb: 3, pb: 2, borderBottom: "2px solid #E0E0E0" }}>
              <Typography
                variant="subtitle2"
                component="h3"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  mb: 1.5,
                  fontSize: "0.95rem",
                }}
              >
                Overall Rating
              </Typography>
              <Stack spacing={1.5}>
                {Object.entries(review.ratings)
                  .filter(
                    (entry): entry is [string, number] =>
                      typeof entry[1] === "number" && entry[1] > 0,
                  )
                  .map(([key, value]) => {
                    const labels: Record<string, string> = {
                      a11y_overall: "Accessibility",
                      accessibility: "Accessibility",
                      safety_overall: "Safety",
                      safety: "Safety",
                      inclusivity_overall: "Inclusion",
                      inclusivity: "Inclusion",
                    };
                    const colors: Record<string, string> = {
                      a11y_overall: "#2E7D32",
                      accessibility: "#2E7D32",
                      safety_overall: "#C62828",
                      safety: "#C62828",
                      inclusivity_overall: "#9C27B0",
                      inclusivity: "#9C27B0",
                    };
                    const label = labels[key];
                    if (!label) return null;

                    return (
                      <Box key={key} sx={{ position: "relative" }}>
                        {/* Screen readers hear ONE phrase: "Accessibility, 4 out of 5 stars"
                          (instead of "Accessibility, 4 Stars, image, 4 slash 5") */}
                        <Box component="span" sx={visuallyHidden}>
                          {`${label}, ${spokenStars(value)}`}
                        </Box>
                        <Box
                          aria-hidden="true"
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 500,
                              color: "text.primary",
                              minWidth: "90px",
                            }}
                          >
                            {label}
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Rating
                              value={value}
                              readOnly
                              size="small"
                              sx={{
                                "& .MuiRating-icon": {
                                  color: colors[key],
                                },
                              }}
                            />
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: 600,
                                color: colors[key],
                                minWidth: "25px",
                              }}
                            >
                              {value}/5
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
              </Stack>
            </Box>
          )}

        {/* Experience Text */}
        {review.experience_text && (
          <Box sx={{ mb: 3, pb: 2, borderBottom: "2px solid #E0E0E0" }}>
            <Typography
              variant="subtitle2"
              component="h3"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                mb: 1,
                fontSize: "0.95rem",
              }}
            >
              Experience
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
              }}
            >
              {review.experience_text}
            </Typography>
          </Box>
        )}

        {/* Legacy written feedback sections (for displaying older reviews) */}
        {[
          { label: "Accommodations", text: review.share_accommodations_text },
          { label: "What Went Well", text: review.share_positive_text },
          { label: "Challenges", text: review.share_challenges_text },
          { label: "Community & Groups", text: review.share_groups_text },
        ]
          .filter((section) => Boolean(section.text && section.text.trim()))
          .map((section) => (
            <Box
              key={section.label}
              sx={{ mb: 3, pb: 2, borderBottom: "2px solid #E0E0E0" }}
            >
              <Typography
                variant="subtitle2"
                component="h3"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  mb: 1,
                  fontSize: "0.95rem",
                }}
              >
                {section.label}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.primary",
                  lineHeight: 1.6,
                  whiteSpace: "pre-wrap",
                }}
              >
                {section.text}
              </Typography>
            </Box>
          ))}

        {/* Topics Discussed */}
        {review.topics && review.topics.length > 0 && (
          <Box sx={{ mb: 3, pb: 2, borderBottom: "2px solid #E0E0E0" }}>
            <Typography
              variant="subtitle2"
              component="h3"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                mb: 1.5,
                fontSize: "0.95rem",
              }}
            >
              Topics Discussed
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              {review.topics.map((topic, idx) => {
                const colors = getTopicColor(topic);
                // Format topic: replace underscores with spaces and capitalize
                const displayTopic = topic
                  .replace(/_/g, " ")
                  .split(" ")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ");

                return (
                  <Chip
                    key={idx}
                    label={displayTopic}
                    size="small"
                    sx={{
                      backgroundColor: colors.bg,
                      color: colors.text,
                      fontWeight: 600,
                      border: `2px solid ${colors.border}`,
                      fontSize: "0.8rem",
                      "& .MuiChip-label": {
                        px: 1.2,
                        py: 0.5,
                      },
                    }}
                  />
                );
              })}
            </Box>
          </Box>
        )}

        {/* Category Ratings */}
        {review.category_ratings &&
          Object.keys(review.category_ratings).length > 0 && (
            <Box>
              <Typography
                variant="subtitle2"
                component="h3"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  mb: 1.5,
                  fontSize: "0.95rem",
                }}
              >
                Detailed Ratings
              </Typography>
              <Stack spacing={1.2}>
                {Object.entries(review.category_ratings).map(
                  ([category, rating]) => (
                    <Box
                      key={category}
                      sx={{
                        position: "relative",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        p: 1,
                        bgcolor: "rgba(0, 0, 0, 0.02)",
                        borderRadius: 1,
                        transition: "all 0.2s ease",
                        "&:hover": {
                          bgcolor: "rgba(0, 0, 0, 0.04)",
                        },
                      }}
                    >
                      {/* Screen readers hear ONE phrase:
                          "Disability Services, 4.0 out of 5 stars" */}
                      <Box component="span" sx={visuallyHidden}>
                        {`${formatCategoryLabel(category)}, ${rating.toFixed(1)} out of 5 stars`}
                      </Box>
                      <Typography
                        variant="body2"
                        aria-hidden="true"
                        sx={{
                          color: "text.primary",
                          fontWeight: 500,
                          flex: 1,
                        }}
                      >
                        {formatCategoryLabel(category)}
                      </Typography>
                      <Box
                        aria-hidden="true"
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Rating
                          value={rating}
                          readOnly
                          size="small"
                          sx={{
                            "& .MuiRating-icon": {
                              color: "#FFC107",
                            },
                          }}
                        />
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 600,
                            color: "text.secondary",
                            minWidth: "25px",
                            textAlign: "right",
                          }}
                        >
                          {rating.toFixed(1)}
                        </Typography>
                      </Box>
                    </Box>
                  ),
                )}
              </Stack>
            </Box>
          )}
      </Box>
    </Card>
  );
};

export default ReviewCard;
