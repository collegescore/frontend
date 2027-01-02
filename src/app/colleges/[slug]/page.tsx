"use client";

import { use, useState, useEffect, useCallback } from "react";
import ReviewCard from "@/components/college/ReviewCard";
import ReviewFilters from "@/components/college/ReviewFilters";
import {
  Alert,
  Box,
  Container,
  Grid,
  Typography,
  CircularProgress,
  IconButton,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { ReviewEntry } from "@/types/review_entry";
import { College } from "@/types/college";
import CollegeCard from "@/components/common/CollegeCard";
import TextLink from "@/components/common/TextLink";
import AccessibilityInfoSection from "@/components/college/AccessibilityInfoSection";
import {
  DisabilityCommunitySection,
  IdProgramSection,
  LegalCasesSection,
  TransSafetySection,
  WebAccessibilitySection,
} from "@/components/college/CollegeResources";
import IdentitySummarySection from "@/components/college/IdentitySummarySection";
import PageSections from "@/components/college/PageSections";
import UniversitySummarySection from "@/components/college/UniversitySummarySection";
import CityOverviewSection, {
  type CityTabKey,
} from "@/components/college/CityOverviewSection";
import { FEATURE_FLAGS } from "@/config/flag";
import NotFound from "@/app/not-found";
import { getCollegeReviews, getCollege } from "@/lib/api";
import { loadData, preferredScrollBehavior } from "@/lib/utils";
import { useUserPreferences } from "@/lib/userPreferences";

const REVIEWS_PER_PAGE = 10;

export default function CollegeSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [error, setError] = useState<string>("");
  const [reviewsError, setReviewsError] = useState<string>("");
  const [loadingCollege, setLoadingCollege] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [allReviews, setAllReviews] = useState<ReviewEntry[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<ReviewEntry[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [college, setCollege] = useState<College | null>(null);
  const { preferences, isHidden } = useUserPreferences();

  const hiddenCityTabs: CityTabKey[] = [
    isHidden("city_transit") ? "transit" : null,
    isHidden("city_mobility") ? "mobility" : null,
    isHidden("city_dhh") ? "dhh" : null,
    isHidden("city_air_quality") ? "air_quality" : null,
    isHidden("city_diversity") ? "diversity" : null,
  ].filter((t): t is CityTabKey => t !== null);

  //load colleges info from the backend
  useEffect(() => {
    if (!FEATURE_FLAGS.isCollegePageBackendEnabled) return;
    loadData(
      () => getCollege(slug),
      setCollege,
      setError,
      setLoadingCollege,
      "Failed to load college information.",
    )();
  }, [slug]);

  //load the reviews from the backend (non-blocking: college page renders immediately)
  useEffect(() => {
    if (!FEATURE_FLAGS.isCollegePageBackendEnabled) return;
    loadData(
      () => getCollegeReviews(slug),
      (reviews) => {
        setAllReviews(reviews);
        setFilteredReviews(reviews);
        setCurrentPage(1); // Reset to first page when reviews load
      },
      setReviewsError,
      setLoadingReviews,
      "Failed to load college reviews.",
    )();
  }, [slug]);

  // Reset to first page when filters change
  const handleFiltersChange = useCallback((filtered: ReviewEntry[]) => {
    setFilteredReviews(filtered);
    setCurrentPage(1);
  }, []);

  // Pagination calculations
  const totalPages = Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE);
  const startIndex = (currentPage - 1) * REVIEWS_PER_PAGE;
  const endIndex = startIndex + REVIEWS_PER_PAGE;
  const displayedReviews = filteredReviews.slice(startIndex, endIndex);

  const focusReviewsHeader = () => {
    const header = document.getElementById("reviews-header");
    if (!header) return;
    header.scrollIntoView({ behavior: preferredScrollBehavior() });
    header.focus({ preventScroll: true });
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      focusReviewsHeader();
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      focusReviewsHeader();
    }
  };

  // if the search flag is disabled, show the not found screen.
  if (!FEATURE_FLAGS.isSearchEnabled) {
    return <NotFound />;
  }

  return (
    <>
      {loadingCollege ? (
        //While data is loading show loading symbol
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress
            color="primary"
            aria-label="Loading college information"
          />
        </Box>
      ) : error || !college ? (
        //Error or college not found
        <Typography role="alert" color="error" textAlign="center">
          {error || "College not found."}
        </Typography>
      ) : (
        //Data loaded successfully
        <Container id={`${slug}-page`} sx={{ mt: 4, mb: 6 }}>
          {/**Hero version of the college card from the search page */}
          <CollegeCard variant="hero" college={college} />

          {college.parent_college && (
            <Alert severity="info" sx={{ my: 2 }}>
              {college.university_type === "Department / Graduate School" ? (
                <>
                  <strong>Department / Graduate School listing:</strong> The
                  accessibility information and reviews on this page apply only
                  to <strong>{college.name}</strong>, part of{" "}
                  <TextLink
                    href={`/colleges/${encodeURIComponent(college.parent_college.slug)}`}
                  >
                    {college.parent_college.name}
                  </TextLink>
                  .
                </>
              ) : (
                <>
                  <strong>Branch campus:</strong> {college.name} is a campus of{" "}
                  <TextLink
                    href={`/colleges/${encodeURIComponent(college.parent_college.slug)}`}
                  >
                    {college.parent_college.name}
                  </TextLink>
                  .
                </>
              )}
            </Alert>
          )}

          {!college.parent_college &&
            college.university_type === "Department / Graduate School" && (
              <Alert severity="info" sx={{ my: 2 }}>
                <strong>Department / Graduate School listing:</strong> The
                accessibility information and reviews on this page apply only to{" "}
                <strong>{college.name}</strong>, not necessarily to the entire
                university.
              </Alert>
            )}

          <PageSections collegeName={college.name} collegeSlug={college.slug}>
            {/**1. Accessibility & Support (Disability-first!) */}
            {!isHidden("accessibility_support") && (
              <AccessibilityInfoSection
                info={college.accessibility_info}
                cedarSource={college.sources?.cedar}
                collegeUpdatedAt={college.sources?.college?.checked_at}
                brandColor={college.brand_color}
                collegeName={college.name}
                collegeSlug={college.slug}
                hasDccDetails={
                  !isHidden("disability_community") &&
                  Boolean(college.sources?.dcc)
                }
                hasSdsDetails={
                  !isHidden("disability_community") &&
                  Boolean(college.sources?.sds?.programs?.length)
                }
                hasIdProgramDetails={
                  !isHidden("id_programs") &&
                  Boolean(
                    college.sources?.ctp ||
                    college.sources?.ihea ||
                    college.sources?.thinkcollege,
                  )
                }
              />
            )}

            {/**2. Disability Community, Programs & Digital/Legal Accessibility */}
            {!isHidden("disability_community") && (
              <DisabilityCommunitySection sources={college.sources} />
            )}
            {!isHidden("id_programs") && (
              <IdProgramSection sources={college.sources} />
            )}
            {!isHidden("web_accessibility") && (
              <WebAccessibilitySection sources={college.sources} />
            )}
            {!isHidden("legal_cases") && (
              <LegalCasesSection sources={college.sources} />
            )}

            {/**3. Student Reviews & Anonymous Reviewer Community Summary (only when unlocked) */}
            {!isHidden("reviews") &&
              college.scores_unlocked &&
              college.identity_summary && (
                <IdentitySummarySection
                  summary={college.identity_summary}
                  minGroupSize={college.min_reviews_for_identity_group}
                />
              )}

            {!isHidden("reviews") &&
              (() => {
                const minRequired = college.min_reviews_required ?? 10;
                const collected = college.num_reviews ?? 0;
                const isBelowThreshold =
                  college.scores_unlocked === false ||
                  (!loadingReviews &&
                    collected < minRequired &&
                    allReviews.length === 0);

                if (isBelowThreshold) {
                  return null;
                }

                if (loadingReviews) {
                  return (
                    <Box
                      sx={{ display: "flex", justifyContent: "center", py: 4 }}
                    >
                      <CircularProgress
                        size={28}
                        aria-label="Loading college reviews"
                      />
                    </Box>
                  );
                }

                if (reviewsError) {
                  return (
                    <Typography role="alert" color="error" sx={{ py: 2 }}>
                      {reviewsError}
                    </Typography>
                  );
                }

                return (
                  <Grid container spacing={3} py={3} alignItems="start">
                    <Grid size={12}>
                      <Box
                        sx={{
                          mb: 4,
                        }}
                      >
                        <Typography
                          id="reviews-header"
                          data-section="Reviews"
                          tabIndex={-1}
                          variant="h4"
                          component="h2"
                          sx={{ fontWeight: 800, mb: 3, scrollMarginTop: 96 }}
                        >
                          Reviews ({filteredReviews.length})
                        </Typography>
                        {FEATURE_FLAGS.isReviewSortEnabled && ( //show filter component
                          <ReviewFilters
                            reviews={allReviews}
                            onFiltersChange={handleFiltersChange}
                          />
                        )}
                      </Box>
                      {displayedReviews.length > 0 ? (
                        <Box
                          aria-labelledby="reviews-header"
                          component="ul"
                          sx={{
                            listStyle: "none",
                            padding: 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                            minHeight: "400px", // Prevent layout shift when pagination changes
                          }}
                        >
                          {/*Get reviews from backend as list items */}
                          {displayedReviews.map((review) => (
                            <Box component="li" key={review.id}>
                              <ReviewCard review={review} />
                            </Box>
                          ))}
                        </Box>
                      ) : (
                        <Typography
                          variant="body2"
                          sx={{
                            color: "text.secondary",
                            py: 3,
                            textAlign: "center",
                          }}
                        >
                          No reviews match your current filters.
                        </Typography>
                      )}

                      {/* Pagination Controls */}
                      {totalPages > 1 && displayedReviews.length > 0 && (
                        <Box
                          component="nav"
                          aria-label="Review pages"
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 2,
                            mt: 4,
                            pt: 3,
                            borderTop: "1px solid #E0E0E0",
                          }}
                        >
                          <IconButton
                            onClick={handlePreviousPage}
                            disabled={currentPage === 1}
                            aria-label="Previous page"
                            sx={{
                              color:
                                currentPage === 1
                                  ? "action.disabled"
                                  : "primary.main",
                              "&:hover": {
                                bgcolor:
                                  currentPage === 1
                                    ? "transparent"
                                    : "action.hover",
                              },
                            }}
                          >
                            <ArrowBackIcon aria-hidden="true" />
                          </IconButton>

                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 600,
                              color: "text.primary",
                              minWidth: "100px",
                              textAlign: "center",
                            }}
                          >
                            Page {currentPage} of {totalPages}
                          </Typography>

                          <IconButton
                            onClick={handleNextPage}
                            disabled={currentPage === totalPages}
                            aria-label="Next page"
                            sx={{
                              color:
                                currentPage === totalPages
                                  ? "action.disabled"
                                  : "primary.main",
                              "&:hover": {
                                bgcolor:
                                  currentPage === totalPages
                                    ? "transparent"
                                    : "action.hover",
                              },
                            }}
                          >
                            <ArrowForwardIcon aria-hidden="true" />
                          </IconButton>
                        </Box>
                      )}
                    </Grid>
                  </Grid>
                );
              })()}

            {/**4. City & Regional Context (transit, terrain/walkability, DHH community, air quality, diversity, state safety) */}
            {college.accessibility_info?.city_overview && (
              <CityOverviewSection
                data={college.accessibility_info.city_overview}
                diversityCheckedAt={college.sources?.census?.checked_at}
                airQualityCheckedAt={college.sources?.air_quality?.checked_at}
                airQualitySourceUrl={college.sources?.air_quality?.url}
                terrainCheckedAt={college.sources?.terrain?.checked_at}
                terrainSourceUrl={college.sources?.terrain?.url}
                walkabilityCheckedAt={college.sources?.walkability?.checked_at}
                walkabilitySourceUrl={college.sources?.walkability?.url}
                sidewalkMapsCheckedAt={
                  college.sources?.sidewalk_maps?.checked_at
                }
                city={college.city}
                state={college.state}
                brandColor={college.brand_color}
                hiddenTabs={hiddenCityTabs}
              />
            )}

            {!isHidden("trans_safety") && (
              <TransSafetySection
                state={college.state}
                sources={college.sources}
              />
            )}

            {/**5. General Campus Overview (College Scorecard & IPEDS offerings) */}
            {!isHidden("campus_info") && (
              <UniversitySummarySection
                summary={college.university_summary}
                ipedsIc={college.accessibility_info?.ipeds_ic}
                checkedAt={college.sources?.scorecard?.checked_at}
                brandColor={college.brand_color}
                hideKeyStats
              />
            )}

            {!isHidden("affiliated_campuses") &&
              college.child_colleges &&
              college.child_colleges.length > 0 && (
                <Box
                  component="section"
                  aria-labelledby="affiliated-campuses-heading"
                  sx={{
                    my: 3,
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: "#F8F9FA",
                    border: "1px solid #E0E0E0",
                  }}
                >
                  <Typography
                    id="affiliated-campuses-heading"
                    variant="h6"
                    component="h2"
                    sx={{ fontWeight: 700, mb: 1.5 }}
                  >
                    Campuses &amp; Affiliated Schools
                  </Typography>
                  <Box
                    component="ul"
                    sx={{
                      listStyle: "none",
                      p: 0,
                      m: 0,
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 2,
                    }}
                  >
                    {college.child_colleges.map((child) => (
                      <Box component="li" key={child.slug}>
                        <TextLink
                          href={`/colleges/${encodeURIComponent(child.slug)}`}
                        >
                          {child.name}
                        </TextLink>
                        {(child.city || child.state) && (
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.secondary"
                          >
                            {" "}
                            (
                            {[child.city, child.state]
                              .filter(Boolean)
                              .join(", ")}
                            )
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}

            <Box sx={{ mt: 4, pt: 3, borderTop: "1px solid #E0E0E0" }}>
              {preferences.hiddenSections.length > 0 && (
                <Typography sx={{ mb: 1.5 }} color="text.secondary">
                  Some sections are hidden by your display settings.{" "}
                  <TextLink href="/account?tab=settings">
                    Manage display settings
                  </TextLink>
                  .
                </Typography>
              )}
              <Typography sx={{ mb: 1.5 }}>
                Work here?{" "}
                <TextLink
                  href={`/colleges/${encodeURIComponent(college.slug)}/edit`}
                >
                  Update this college&rsquo;s information
                </TextLink>
              </Typography>

              <Typography>
                Looking for more?{" "}
                <TextLink href="/resources">
                  See other sites that can help you choose a college
                </TextLink>
              </Typography>
            </Box>
          </PageSections>
        </Container>
      )}
    </>
  );
}
