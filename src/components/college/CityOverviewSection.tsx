/**
 * CityOverviewSection
 *
 * Displays city-level information including transit accessibility and diversity.
 */

import { COLLEGE_SECTIONS } from "@/lib/viewChoices";
import {
  Box,
  Typography,
  Paper,
  LinearProgress,
  Link,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
} from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { CityOverview } from "@/types/college";
import { useState } from "react";
import DirectionsTransitIcon from "@mui/icons-material/DirectionsTransit";
import PeopleIcon from "@mui/icons-material/People";
import HearingIcon from "@mui/icons-material/Hearing";
import AirIcon from "@mui/icons-material/Air";
import TerrainIcon from "@mui/icons-material/Terrain";
import SourceNote, { formatMonth } from "./SourceNote";
import AccessibleProgressBar from "@/components/common/AccessibleProgressBar";
import TextLink from "@/components/common/TextLink";

interface CityOverviewSectionProps {
  data?: CityOverview;
  diversityCheckedAt?: string;
  airQualityCheckedAt?: string;
  airQualitySourceUrl?: string;
  terrainCheckedAt?: string;
  terrainSourceUrl?: string;
  walkabilityCheckedAt?: string;
  walkabilitySourceUrl?: string;
  sidewalkMapsCheckedAt?: string;
  city?: string;
  state?: string;
  brandColor?: string;
}

type CityTabKey = "transit" | "diversity" | "dhh" | "air_quality" | "mobility";

function getAqiCategory(aqi: number): { label: string; color: string } {
  if (aqi <= 50) return { label: "Good", color: "#2E7D32" };
  if (aqi <= 100) return { label: "Moderate", color: "#9C6500" };
  if (aqi <= 150) {
    return { label: "Unhealthy for Sensitive Groups", color: "#C62828" };
  }
  if (aqi <= 200) return { label: "Unhealthy", color: "#B71C1C" };
  return { label: "Very Unhealthy", color: "#6A1B9A" };
}

export default function CityOverviewSection({
  data,
  diversityCheckedAt,
  airQualityCheckedAt,
  airQualitySourceUrl,
  terrainCheckedAt,
  terrainSourceUrl,
  walkabilityCheckedAt,
  walkabilitySourceUrl,
  sidewalkMapsCheckedAt,
  city,
  state,
  brandColor,
}: CityOverviewSectionProps) {
  const [activeTab, setActiveTab] = useState(0);
  const accentColor = brandColor || "#1976D2";

  if (!data || Object.keys(data).length === 0) {
    return null;
  }

  // Build the tab list from the data that exists, so every tab stays aligned
  // with its panel even when some sources are missing
  const tabs = [
    data.transit_accessibility ? "transit" : null,
    data.diversity ? "diversity" : null,
    data.dhh_community ? "dhh" : null,
    data.air_quality ? "air_quality" : null,
    data.terrain || data.walkability || data.sidewalk_maps ? "mobility" : null,
  ].filter(Boolean) as CityTabKey[];
  if (tabs.length === 0) {
    return null;
  }
  const activeKey = tabs[activeTab] ?? tabs[0];

  const getScoreLabel = (score: number) => {
    if (score >= 75) return "Excellent";
    if (score >= 50) return "Good";
    if (score >= 25) return "Fair";
    return "Needs Improvement";
  };

  return (
    <Box component="section" sx={{ py: 4 }}>
      <Typography
        variant="h4"
        component="h2"
        data-section={COLLEGE_SECTIONS.city}
        sx={{
          fontWeight: 700,
          mb: 3,
          fontSize: { xs: "1.75rem", md: "2.125rem" },
          color: "text.primary",
        }}
      >
        {city}, {state} — City Overview
      </Typography>

      <Typography
        variant="body2"
        sx={{
          color: "text.secondary",
          mb: 3,
          fontSize: "0.9375rem",
        }}
      >
        Information about the city where the college is located, including
        transit accessibility, community demographics, Deaf and hard-of-hearing
        community presence, and air quality.
      </Typography>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs
          value={tabs.indexOf(activeKey)}
          onChange={(e, v) => setActiveTab(v)}
          aria-label="City overview"
          variant="scrollable"
          scrollButtons="auto"
        >
          {tabs.map((key) => {
            const tabConfig: Record<
              CityTabKey,
              { label: string; icon: React.ReactElement }
            > = {
              transit: {
                label: "Transit",
                icon: (
                  <DirectionsTransitIcon sx={{ mr: 1 }} aria-hidden="true" />
                ),
              },
              diversity: {
                label: "Diversity",
                icon: <PeopleIcon sx={{ mr: 1 }} aria-hidden="true" />,
              },
              dhh: {
                label: "Deaf & HoH Community",
                icon: <HearingIcon sx={{ mr: 1 }} aria-hidden="true" />,
              },
              air_quality: {
                label: "Air Quality",
                icon: <AirIcon sx={{ mr: 1 }} aria-hidden="true" />,
              },
              mobility: {
                label: "Terrain & Walkability",
                icon: <TerrainIcon sx={{ mr: 1 }} aria-hidden="true" />,
              },
            };
            const { label, icon } = tabConfig[key];
            return (
              <Tab
                key={key}
                // Connect each tab to its panel for screen readers
                id={`city-tab-${key}`}
                aria-controls={`city-tabpanel-${key}`}
                icon={icon}
                label={label}
                iconPosition="start"
                sx={{ textTransform: "none" }}
              />
            );
          })}
        </Tabs>
      </Box>

      {/* TRANSIT TAB */}
      {/* Panels stay on the page (hidden when inactive) so the tabs'
          aria-controls always point to an element that exists */}
      {data.transit_accessibility && (
        <Box
          role="tabpanel"
          id="city-tabpanel-transit"
          aria-labelledby="city-tab-transit"
          hidden={activeKey !== "transit"}
        >
          {/* Scoring Scale Reference - shown once at top */}
          <Box
            sx={{
              p: 2,
              mb: 3,
              backgroundColor: "#F5F5F5",
              borderRadius: 1,
              borderLeft: `4px solid ${accentColor}`,
            }}
            role="region"
            aria-label="Scoring scale reference for transit metrics"
          >
            {/* Real heading (fixes WAVE "Possible heading") */}
            <Typography
              variant="caption"
              component="h3"
              sx={{
                m: 0,
                fontWeight: 600,
                color: "text.secondary",
                display: "block",
                mb: 1.5,
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              <span aria-hidden="true">Scoring Scale (0-100)</span>
              <Box component="span" sx={visuallyHidden}>
                Scoring scale, 0 to 100
              </Box>
            </Typography>

            {/* A real list, so screen readers say "list, 4 items" */}
            <Box
              component="ul"
              role="list"
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1,
                m: 0,
                p: 0,
                listStyle: "none",
              }}
            >
              {[
                {
                  range: "75-100",
                  spoken: "75 to 100",
                  label: "Excellent",
                  color: "#1DB679",
                  desc: "Exceeds expectations",
                },
                {
                  range: "50-74",
                  spoken: "50 to 74",
                  label: "Good",
                  color: "#457B9D",
                  desc: "Meets most expectations",
                },
                {
                  range: "25-49",
                  spoken: "25 to 49",
                  label: "Fair",
                  color: "#F4A261",
                  desc: "Below expectations",
                },
                {
                  range: "0-24",
                  spoken: "0 to 24",
                  label: "Needs Improvement",
                  color: "#E63946",
                  desc: "Significant issues",
                },
              ].map((item) => (
                <Box
                  component="li"
                  role="listitem"
                  key={item.range}
                  sx={{
                    display: "flex",
                    gap: 1.5,
                    alignItems: "center",
                    position: "relative",
                  }}
                >
                  <Box
                    sx={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "2px",
                      backgroundColor: item.color,
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.primary",
                      fontSize: "0.8125rem",
                    }}
                  >
                    {/* Screen readers read "75-100" as "75100", so they get
                        "75 to 100" instead; the visible text is unchanged */}
                    <Box component="span" sx={visuallyHidden}>
                      {`${item.spoken} means ${item.label}: ${item.desc.toLowerCase()}`}
                    </Box>
                    <span aria-hidden="true">
                      <strong>{item.range}:</strong> {item.label} — {item.desc}
                    </span>
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {data.transit_accessibility.overall_score !== undefined && (
            <>
              <Paper
                elevation={0}
                sx={{
                  p: 3.5,
                  mb: 3,
                  bgcolor: `${accentColor}08`,
                  borderLeft: `5px solid ${accentColor}`,
                  borderRadius: 1,
                }}
              >
                {/* Overall score: a <div> with <span>s instead of a short, big <p>,
                    so WAVE doesn't flag the number as a "Possible heading".
                    The hidden text gives screen readers context for the number. */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-end",
                    gap: 2,
                    mb: 1,
                  }}
                >
                  {/* Screen readers hear "Overall transit accessibility score:
                      65.2 out of 100" (instead of "65.2 slash 100") */}
                  <Box component="span" sx={visuallyHidden}>
                    {typeof data.transit_accessibility.overall_score ===
                    "number"
                      ? `Overall transit accessibility score: ${data.transit_accessibility.overall_score.toFixed(1)} out of 100`
                      : "Overall transit accessibility score unavailable"}
                  </Box>
                  <Typography
                    variant="h3"
                    component="span"
                    aria-hidden="true"
                    sx={{
                      display: "block",
                      lineHeight: 1.2,
                      fontWeight: 700,
                      color: (theme) => {
                        const score =
                          data.transit_accessibility?.overall_score || 0;
                        if (score >= 75) return theme.palette.success.dark;
                        if (score >= 50) return theme.palette.info.dark;
                        if (score >= 25) return theme.palette.warning.dark;
                        return theme.palette.error.dark;
                      },
                      fontSize: "2.5rem",
                    }}
                  >
                    {typeof data.transit_accessibility?.overall_score ===
                    "number"
                      ? data.transit_accessibility.overall_score.toFixed(1)
                      : "N/A"}
                  </Typography>
                  <Typography
                    variant="body1"
                    component="span"
                    aria-hidden="true"
                    sx={{
                      display: "block",
                      fontWeight: 600,
                      color: (theme) => {
                        const score =
                          data.transit_accessibility?.overall_score || 0;
                        if (score >= 75) return theme.palette.success.dark;
                        if (score >= 50) return theme.palette.info.dark;
                        if (score >= 25) return theme.palette.warning.dark;
                        return theme.palette.error.dark;
                      },
                      mb: 0.5,
                    }}
                  >
                    / 100
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.9375rem",
                    mb: 2,
                  }}
                >
                  {getScoreLabel(
                    data.transit_accessibility?.overall_score || 0,
                  )}{" "}
                  public transit accessibility
                </Typography>
                {data.transit_accessibility?.source && (
                  <Link
                    href="https://transitaccessibility.kines.umich.edu/"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ fontSize: "0.8rem" }}
                  >
                    Data from {data.transit_accessibility.source}
                    <Box component="span" sx={visuallyHidden}>
                      {" "}
                      (opens in a new tab)
                    </Box>
                  </Link>
                )}
              </Paper>

              {/* Transit Metrics */}
              <Grid container spacing={2}>
                {[
                  {
                    label: "Accommodation",
                    value: data.transit_accessibility.accommodation,
                    fullDescription:
                      "Physical accessibility of vehicles and stations (wheelchair ramps, elevators, accessible seating, ADA compliance). Higher scores indicate better wheelchair access.",
                  },
                  {
                    label: "Adjacency",
                    value: data.transit_accessibility.adjacency,
                    fullDescription:
                      "Distance to transit stops from residences and employment centers. Higher scores indicate stops are closer and more convenient.",
                  },
                  {
                    label: "Availability",
                    value: data.transit_accessibility.availability,
                    fullDescription:
                      "Service frequency and coverage areas. Higher scores indicate more frequent service and broader route coverage.",
                  },
                  {
                    label: "Affordability",
                    value: data.transit_accessibility.affordability,
                    fullDescription:
                      "Cost of transit passes relative to median income. Higher scores indicate more affordable transit options.",
                  },
                  {
                    label: "Acceptability",
                    value: data.transit_accessibility.acceptability,
                    fullDescription:
                      "Safety, cleanliness, real-time information, and system navigation ease. Higher scores indicate a more pleasant experience.",
                  },
                ].map(
                  (metric) =>
                    metric.value !== undefined && (
                      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={metric.label}>
                        <Box
                          sx={{
                            p: 2,
                            border: "1px solid #E0E0E0",
                            borderRadius: 1,
                          }}
                        >
                          <AccessibleProgressBar
                            value={metric.value}
                            label={metric.label}
                            fullDescription={metric.fullDescription}
                            maxValue={100}
                            ariaLabel={`${metric.label}: ${metric.value} out of 100`}
                          />
                        </Box>
                      </Grid>
                    ),
                )}
              </Grid>
            </>
          )}
        </Box>
      )}

      {/* DIVERSITY TAB */}
      {data.diversity && (
        <Box
          role="tabpanel"
          id="city-tabpanel-diversity"
          aria-labelledby="city-tab-diversity"
          hidden={activeKey !== "diversity"}
        >
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              mb: 2,
              fontSize: "0.9375rem",
            }}
          >
            Community demographics based on Census data for{" "}
            {data.diversity.geographic_scope === "county"
              ? `${data.diversity.geographic_name || `${city}, ${state}`} (county-level)`
              : data.diversity.geographic_name || `${city}, ${state}`}
            .
          </Typography>

          <SourceNote
            name="the U.S. Census Bureau"
            url="https://www.census.gov/programs-surveys/acs"
            checkedAt={diversityCheckedAt}
          />

          {/* Diversity Data - Simple List Format for Accessibility */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 0,
            }}
          >
            {(() => {
              // Sort demographics by percentage, highest to lowest
              const demographics = [
                { label: "White", value: data.diversity.white_percentage },
                {
                  label: "Black/African American",
                  value: data.diversity.black_percentage,
                },
                {
                  label: "Hispanic/Latino",
                  value: data.diversity.hispanic_percentage,
                },
                { label: "Asian", value: data.diversity.asian_percentage },
                {
                  label: "Multiracial",
                  value: data.diversity.two_or_more_percentage,
                },
                {
                  label: "American Indian/Alaska Native",
                  value: data.diversity.american_indian_percentage,
                },
                {
                  label: "Native Hawaiian/Pacific Islander",
                  value: data.diversity.nhpi_percentage,
                },
                {
                  label: "Other",
                  value: data.diversity.other_percentage,
                },
              ]
                .filter(
                  (item): item is { label: string; value: number } =>
                    typeof item.value === "number" &&
                    Number.isFinite(item.value),
                )
                .sort((a, b) => b.value - a.value);

              return demographics.map((item, index) => (
                <Box
                  key={item.label}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    py: 1.5,
                    px: 2,
                    borderBottom:
                      index < demographics.length - 1
                        ? "1px solid #E0E0E0"
                        : "none",
                    backgroundColor:
                      index % 2 === 0 ? "#FAFAFA" : "transparent",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.primary",
                      fontWeight: 500,
                      fontSize: "0.9375rem",
                    }}
                  >
                    {item.label}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      color: "text.primary",
                      fontSize: "0.9375rem",
                      minWidth: "50px",
                      textAlign: "right",
                    }}
                  >
                    {item.value?.toFixed(1)}%
                  </Typography>
                </Box>
              ));
            })()}
          </Box>

          {/* Summary insight */}
          <Box
            sx={{
              mt: 2.5,
              p: 2,
              backgroundColor: "#F5F5F5",
              borderRadius: 1,
              borderLeft: `4px solid ${accentColor}`,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                fontSize: "0.9375rem",
                lineHeight: 1.6,
              }}
            >
              {(() => {
                const sorted = [
                  { label: "White", value: data.diversity.white_percentage },
                  {
                    label: "Black/African American",
                    value: data.diversity.black_percentage,
                  },
                  {
                    label: "Hispanic/Latino",
                    value: data.diversity.hispanic_percentage,
                  },
                  { label: "Asian", value: data.diversity.asian_percentage },
                  {
                    label: "Multiracial",
                    value: data.diversity.two_or_more_percentage,
                  },
                  {
                    label: "American Indian/Alaska Native",
                    value: data.diversity.american_indian_percentage,
                  },
                  {
                    label: "Native Hawaiian/Pacific Islander",
                    value: data.diversity.nhpi_percentage,
                  },
                  {
                    label: "Other",
                    value: data.diversity.other_percentage,
                  },
                ]
                  .filter((item) => item.value !== undefined)
                  .sort((a, b) => (b.value || 0) - (a.value || 0));

                if (sorted.length >= 2) {
                  return `The ${city} area is predominantly ${sorted[0].label?.toLowerCase()} (${sorted[0].value?.toFixed(1)}%) and ${sorted[1].label?.toLowerCase()} (${sorted[1].value?.toFixed(1)}%).`;
                }
                return "See above for demographic breakdown.";
              })()}
            </Typography>
          </Box>
        </Box>
      )}

      {/* DEAF & HARD OF HEARING COMMUNITY TAB */}
      {data.dhh_community && (
        <Box
          role="tabpanel"
          id="city-tabpanel-dhh"
          aria-labelledby="city-tab-dhh"
          hidden={activeKey !== "dhh"}
        >
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              mb: 2,
              fontSize: "0.9375rem",
            }}
          >
            Residents who are deaf or have serious difficulty hearing in{" "}
            {data.dhh_community.geographic_scope === "county"
              ? `${data.dhh_community.geographic_name || `${city}, ${state}`} (county-level)`
              : data.dhh_community.geographic_name || `${city}, ${state}`}
            . Knowing the size of the local Deaf and hard-of-hearing community,
            especially among young adults, can help students gauge peer
            community and signing spaces outside campus.
          </Typography>

          <SourceNote
            name="the U.S. Census Bureau"
            url="https://www.census.gov/programs-surveys/acs"
            checkedAt={diversityCheckedAt}
          />

          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {typeof data.dhh_community.young_adult_dhh_count === "number" && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography
                      variant="caption"
                      component="h3"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        display: "block",
                        mb: 1,
                      }}
                    >
                      Young Adults (Ages 18–34)
                    </Typography>
                    <Typography
                      variant="h5"
                      component="p"
                      sx={{ fontWeight: 700, color: "text.primary", mb: 0.5 }}
                    >
                      {data.dhh_community.young_adult_dhh_count.toLocaleString()}
                    </Typography>
                    {typeof data.dhh_community.young_adult_dhh_percentage ===
                      "number" && (
                      <Typography variant="body2" color="text.secondary">
                        {data.dhh_community.young_adult_dhh_percentage.toFixed(
                          1,
                        )}
                        % of local residents ages 18–34
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )}

            {typeof data.dhh_community.under_65_dhh_count === "number" && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography
                      variant="caption"
                      component="h3"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        display: "block",
                        mb: 1,
                      }}
                    >
                      Under Age 65
                    </Typography>
                    <Typography
                      variant="h5"
                      component="p"
                      sx={{ fontWeight: 700, color: "text.primary", mb: 0.5 }}
                    >
                      {data.dhh_community.under_65_dhh_count.toLocaleString()}
                    </Typography>
                    {typeof data.dhh_community.under_65_dhh_percentage ===
                      "number" && (
                      <Typography variant="body2" color="text.secondary">
                        {data.dhh_community.under_65_dhh_percentage.toFixed(1)}%
                        of residents under 65
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )}

            {typeof data.dhh_community.dhh_count === "number" && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography
                      variant="caption"
                      component="h3"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        display: "block",
                        mb: 1,
                      }}
                    >
                      All Ages
                    </Typography>
                    <Typography
                      variant="h5"
                      component="p"
                      sx={{ fontWeight: 700, color: "text.primary", mb: 0.5 }}
                    >
                      {data.dhh_community.dhh_count.toLocaleString()}
                    </Typography>
                    {typeof data.dhh_community.dhh_percentage === "number" && (
                      <Typography variant="body2" color="text.secondary">
                        {data.dhh_community.dhh_percentage.toFixed(1)}% of all
                        residents
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>

          <Box
            sx={{
              p: 2,
              backgroundColor: "#F5F5F5",
              borderRadius: 1,
              borderLeft: `4px solid ${accentColor}`,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                fontSize: "0.9375rem",
                lineHeight: 1.6,
              }}
            >
              Census ACS Table B18102 counts residents who report being deaf or
              having serious difficulty hearing; it does not directly measure
              ASL fluency, so young-adult and under-65 totals are shown
              separately from older-adult hearing loss.
            </Typography>
          </Box>
        </Box>
      )}

      {/* AIR QUALITY TAB */}
      {data.air_quality && (
        <Box
          role="tabpanel"
          id="city-tabpanel-air_quality"
          aria-labelledby="city-tab-air_quality"
          hidden={activeKey !== "air_quality"}
        >
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              mb: 2,
              fontSize: "0.9375rem",
            }}
          >
            Annual outdoor air quality summary
            {data.air_quality.year
              ? ` (${data.air_quality.year})`
              : ""} for{" "}
            {data.air_quality.geographic_scope === "cbsa"
              ? `${data.air_quality.geographic_name || `${city}, ${state}`} (metro area)`
              : data.air_quality.geographic_name || `${city}, ${state}`}
            . Helpful for students with asthma, allergies, or chronic
            respiratory conditions.
          </Typography>

          <SourceNote
            name="the U.S. Environmental Protection Agency"
            url={
              airQualitySourceUrl ||
              "https://aqs.epa.gov/aqsweb/airdata/download_files.html"
            }
            checkedAt={airQualityCheckedAt}
          />

          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {typeof data.air_quality.median_aqi === "number" && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography
                      variant="caption"
                      component="h3"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        display: "block",
                        mb: 1,
                      }}
                    >
                      Median Daily AQI
                    </Typography>
                    <Typography
                      variant="h5"
                      component="p"
                      sx={{
                        fontWeight: 700,
                        color: getAqiCategory(data.air_quality.median_aqi)
                          .color,
                        mb: 0.5,
                      }}
                    >
                      {data.air_quality.median_aqi}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {getAqiCategory(data.air_quality.median_aqi).label}
                      {typeof data.air_quality.percentile_90_aqi === "number"
                        ? ` (90th percentile: ${data.air_quality.percentile_90_aqi})`
                        : ""}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {typeof data.air_quality.unhealthy_total_days === "number" && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography
                      variant="caption"
                      component="h3"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        display: "block",
                        mb: 1,
                      }}
                    >
                      Unhealthy Days (AQI 101+)
                    </Typography>
                    <Typography
                      variant="h5"
                      component="p"
                      sx={{ fontWeight: 700, color: "text.primary", mb: 0.5 }}
                    >
                      {data.air_quality.unhealthy_total_days}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {typeof data.air_quality.days_with_aqi === "number"
                        ? `out of ${data.air_quality.days_with_aqi} monitored days`
                        : "monitored days"}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {typeof data.air_quality.good_days === "number" && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography
                      variant="caption"
                      component="h3"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        display: "block",
                        mb: 1,
                      }}
                    >
                      Good Air Days (AQI 0–50)
                    </Typography>
                    <Typography
                      variant="h5"
                      component="p"
                      sx={{ fontWeight: 700, color: "text.primary", mb: 0.5 }}
                    >
                      {data.air_quality.good_days}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {data.air_quality.primary_pollutant
                        ? `Main pollutant: ${data.air_quality.primary_pollutant}`
                        : "EPA AirData monitoring"}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>

          {typeof data.air_quality.max_aqi === "number" && (
            <Box
              sx={{
                p: 2,
                backgroundColor: "#F5F5F5",
                borderRadius: 1,
                borderLeft: `4px solid ${accentColor}`,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: "text.primary",
                  fontSize: "0.9375rem",
                  lineHeight: 1.6,
                }}
              >
                Peak single-day AQI was {data.air_quality.max_aqi} (
                {getAqiCategory(data.air_quality.max_aqi).label}). Lower AQI
                values mean cleaner air; days above 100 can affect sensitive
                groups, including people with asthma or lung conditions.
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {/* TERRAIN & WALKABILITY TAB */}
      {(data.terrain || data.walkability || data.sidewalk_maps) && (
        <Box
          role="tabpanel"
          id="city-tabpanel-mobility"
          aria-labelledby="city-tab-mobility"
          hidden={activeKey !== "mobility"}
        >
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              mb: 2,
              fontSize: "0.9375rem",
            }}
          >
            Physical terrain hilliness and surrounding walkability/transit
            context for {city}, {state}. Helpful for wheelchair, mobility-aid,
            and non-driving students.
          </Typography>

          {data.terrain && (
            <Box sx={{ mb: 3 }}>
              <SourceNote
                name={
                  data.terrain.source || "Open-Meteo Elevation (Copernicus DEM)"
                }
                url={
                  terrainSourceUrl ||
                  "https://open-meteo.com/en/docs/elevation-api"
                }
                checkedAt={terrainCheckedAt}
              />
              <Grid container spacing={2}>
                {data.terrain.hilliness_label && (
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Card variant="outlined" sx={{ height: "100%" }}>
                      <CardContent>
                        <Typography
                          variant="caption"
                          component="h3"
                          sx={{
                            color: "text.secondary",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            display: "block",
                            mb: 1,
                          }}
                        >
                          Campus Terrain
                        </Typography>
                        <Typography
                          variant="h5"
                          component="p"
                          sx={{
                            fontWeight: 700,
                            color: "text.primary",
                            mb: 0.5,
                          }}
                        >
                          {data.terrain.hilliness_label}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Within {data.terrain.radius_m || 500} m of campus
                          center
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}

                {typeof data.terrain.avg_grade_percent === "number" && (
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Card variant="outlined" sx={{ height: "100%" }}>
                      <CardContent>
                        <Typography
                          variant="caption"
                          component="h3"
                          sx={{
                            color: "text.secondary",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            display: "block",
                            mb: 1,
                          }}
                        >
                          Typical Slope Grade
                        </Typography>
                        <Typography
                          variant="h5"
                          component="p"
                          sx={{
                            fontWeight: 700,
                            color: "text.primary",
                            mb: 0.5,
                          }}
                        >
                          {data.terrain.avg_grade_percent.toFixed(1)}%
                        </Typography>
                        {typeof data.terrain.max_grade_percent === "number" && (
                          <Typography variant="body2" color="text.secondary">
                            Steepest sampled slope:{" "}
                            {data.terrain.max_grade_percent.toFixed(1)}%
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                )}

                {typeof data.terrain.elevation_relief_m === "number" && (
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Card variant="outlined" sx={{ height: "100%" }}>
                      <CardContent>
                        <Typography
                          variant="caption"
                          component="h3"
                          sx={{
                            color: "text.secondary",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            display: "block",
                            mb: 1,
                          }}
                        >
                          Elevation Change
                        </Typography>
                        <Typography
                          variant="h5"
                          component="p"
                          sx={{
                            fontWeight: 700,
                            color: "text.primary",
                            mb: 0.5,
                          }}
                        >
                          {Math.round(data.terrain.elevation_relief_m * 3.281)}{" "}
                          ft
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          ({data.terrain.elevation_relief_m.toFixed(1)} m total
                          relief)
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}

          {data.walkability && (
            <Box>
              <SourceNote
                name={data.walkability.source || "Walk Score"}
                url={walkabilitySourceUrl || "https://www.walkscore.com/"}
                checkedAt={walkabilityCheckedAt}
              />
              <Grid container spacing={2}>
                {[
                  {
                    label: "Walk Score",
                    value: data.walkability.walk_score,
                    desc: data.walkability.walk_description,
                  },
                  {
                    label: "Transit Score",
                    value: data.walkability.transit_score,
                    desc: data.walkability.transit_description,
                  },
                  {
                    label: "Bike Score",
                    value: data.walkability.bike_score,
                    desc: data.walkability.bike_description,
                  },
                ]
                  .filter((item) => typeof item.value === "number")
                  .map((item) => (
                    <Grid size={{ xs: 12, sm: 4 }} key={item.label}>
                      <Card variant="outlined" sx={{ height: "100%" }}>
                        <CardContent>
                          <Typography
                            variant="caption"
                            component="h3"
                            sx={{
                              color: "text.secondary",
                              fontWeight: 600,
                              textTransform: "uppercase",
                              display: "block",
                              mb: 1,
                            }}
                          >
                            {item.label}
                          </Typography>
                          <Typography
                            variant="h5"
                            component="p"
                            sx={{
                              fontWeight: 700,
                              color: "text.primary",
                              mb: 0.5,
                            }}
                          >
                            {item.value} / 100
                          </Typography>
                          {item.desc && (
                            <Typography variant="body2" color="text.secondary">
                              {item.desc}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
              </Grid>
            </Box>
          )}

          {data.sidewalk_maps &&
            (data.sidewalk_maps.accessmap ||
              data.sidewalk_maps.project_sidewalk) && (
              <Box
                sx={{
                  mt: 3,
                  p: 2.5,
                  backgroundColor: "#F5F5F5",
                  borderRadius: 1,
                  borderLeft: `4px solid ${accentColor}`,
                }}
              >
                <Typography
                  variant="subtitle2"
                  component="h3"
                  sx={{ fontWeight: 700, mb: 1, color: "text.primary" }}
                >
                  Interactive Sidewalk &amp; Pedestrian Accessibility Maps
                </Typography>
                <Box
                  component="ul"
                  sx={{ m: 0, mb: 1, pl: 3, listStyle: "disc" }}
                >
                  {data.sidewalk_maps.accessmap && (
                    <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                      <TextLink href={data.sidewalk_maps.accessmap.url}>
                        Open AccessMap for{" "}
                        {data.sidewalk_maps.accessmap.region_name}
                      </TextLink>{" "}
                      — customizable step-free and slope-aware pedestrian
                      routing around campus.
                    </Typography>
                  )}
                  {data.sidewalk_maps.project_sidewalk && (
                    <Typography component="li" variant="body2">
                      <TextLink href={data.sidewalk_maps.project_sidewalk.url}>
                        Explore Project Sidewalk in{" "}
                        {data.sidewalk_maps.project_sidewalk.city_name}
                      </TextLink>{" "}
                      — crowdsourced curb-ramp, sidewalk obstacle, and surface
                      accessibility data.
                    </Typography>
                  )}
                </Box>
                {sidewalkMapsCheckedAt && (
                  <Typography variant="caption" color="text.secondary">
                    Coverage last checked in{" "}
                    {formatMonth(sidewalkMapsCheckedAt)}.
                  </Typography>
                )}
              </Box>
            )}
        </Box>
      )}
    </Box>
  );
}
