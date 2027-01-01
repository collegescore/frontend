"use client";

import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  Suspense,
  useRef,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Container,
  Box,
  Typography,
  CircularProgress,
  Grid,
  Paper,
  IconButton,
  Pagination,
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import NotFound from "../not-found";
import { FEATURE_FLAGS } from "@/config/flag";
import SearchHero from "@/components/search/Hero";
import FilterSidebar from "@/components/search/FilterSidebar";
import CompareTable from "@/components/search/CompareTable";
import { MAX_COMPARE, toCompareCollege } from "@/components/search/CompareData";
import CollegeCard from "@/components/common/CollegeCard";
import { College } from "@/types/college";
import { SearchFilters } from "@/types/search_filters";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";
import {
  filterColleges,
  getCollege,
  getFilteredCollegesCount,
} from "@/lib/api";

const PAGE_SIZE = 12;

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const latestRequest = useRef(0);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const [selectedColleges, setSelectedColleges] = useState<College[]>([]);
  const [searchResults, setSearchResults] = useState<College[]>([]);
  // Full college records (with accessibility info), keyed by slug
  const [details, setDetails] = useState<Record<string, College>>({});

  // Parse URL params into a stable object so FilterSidebar doesn't reset unapplied edits on Compare clicks
  const sort_by = searchParams?.get("sort_by") || "a11y_high_low";
  const state = searchParams?.get("state") || "";
  const has_detailed_info = searchParams?.get("has_detailed_info") === "true";
  const school_type = searchParams?.get("school_type") || "";
  const school_ownership = searchParams?.get("school_ownership") || "";
  const campus_size = searchParams?.get("campus_size") || "";
  const has_disability_cultural_center =
    searchParams?.get("has_disability_cultural_center") === "true";
  const has_deaf_culture_center =
    searchParams?.get("has_deaf_culture_center") === "true";
  const has_asl_program = searchParams?.get("has_asl_program") === "true";
  const has_disability_studies_program =
    searchParams?.get("has_disability_studies_program") === "true";
  const has_deaf_studies_program =
    searchParams?.get("has_deaf_studies_program") === "true";
  const has_braille_courses =
    searchParams?.get("has_braille_courses") === "true";
  const has_autism_program =
    searchParams?.get("has_autism_program") === "true";
  const has_deaf_hoh_program =
    searchParams?.get("has_deaf_hoh_program") === "true";
  const has_intellectual_disability_program =
    searchParams?.get("has_intellectual_disability_program") === "true";
  const has_ld_adhd_program =
    searchParams?.get("has_ld_adhd_program") === "true";
  const has_disability_coaching =
    searchParams?.get("has_disability_coaching") === "true";
  const has_disability_tutoring =
    searchParams?.get("has_disability_tutoring") === "true";
  const has_disability_testing =
    searchParams?.get("has_disability_testing") === "true";
  const min_a11y = Number(searchParams?.get("min_a11y")) || 0;
  const min_safety = Number(searchParams?.get("min_safety")) || 0;
  const min_inclusivity = Number(searchParams?.get("min_inclusivity")) || 0;
  const currentFilters = useMemo<SearchFilters>(
    () => ({
      sort_by,
      state,
      has_detailed_info,
      school_type,
      school_ownership,
      campus_size,
      has_disability_cultural_center,
      has_deaf_culture_center,
      has_asl_program,
      has_disability_studies_program,
      has_deaf_studies_program,
      has_braille_courses,
      has_autism_program,
      has_deaf_hoh_program,
      has_intellectual_disability_program,
      has_ld_adhd_program,
      has_disability_coaching,
      has_disability_tutoring,
      has_disability_testing,
      min_a11y,
      min_safety,
      min_inclusivity,
    }),
    [
      sort_by,
      state,
      has_detailed_info,
      school_type,
      school_ownership,
      campus_size,
      has_disability_cultural_center,
      has_deaf_culture_center,
      has_asl_program,
      has_disability_studies_program,
      has_deaf_studies_program,
      has_braille_courses,
      has_autism_program,
      has_deaf_hoh_program,
      has_intellectual_disability_program,
      has_ld_adhd_program,
      has_disability_coaching,
      has_disability_tutoring,
      has_disability_testing,
      min_a11y,
      min_safety,
      min_inclusivity,
    ],
  );
  // Applying filters leaves the page out of the address, which goes back to page 1
  const page = Math.max(1, Math.floor(Number(searchParams?.get("page"))) || 1);

  const loadData = useCallback(async () => {
    if (!FEATURE_FLAGS.isSearchEnabled) return;
    const request = ++latestRequest.current;
    setLoading(true);
    setError(null);
    setAnnouncement("");
    try {
      const [data, count] = await Promise.all([
        filterColleges({ ...currentFilters, page, limit: PAGE_SIZE }),
        getFilteredCollegesCount(currentFilters),
      ]);
      // Someone may have moved on to another page or filter by now
      if (request !== latestRequest.current) return;
      setColleges(data);
      setTotal(count);
      setAnnouncement(
        count === 0
          ? "No colleges match your filters."
          : `Page ${page} of ${Math.ceil(count / PAGE_SIZE)} loaded.`,
      );
    } catch (error) {
      if (request !== latestRequest.current) return;
      const errorMessage =
        error instanceof Error
          ? error.message
          : "We're having trouble loading the colleges right now.";
      setError(errorMessage);
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [currentFilters, page]);

  useEffect(() => {
    if (!FEATURE_FLAGS.isSearchEnabled) return;
    loadData();
  }, [loadData]);

  const handleApplyFilters = (newFilters: SearchFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) params.set(key, value.toString());
    });
    router.push(`/search?${params.toString()}`);
  };

  const handlePageChange = (_event: unknown, newPage: number) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.set("page", String(newPage));
    router.push(`/search?${params.toString()}`, { scroll: false });
    // The results are above the page buttons
    resultsHeadingRef.current?.focus();
  };

  // ---- Direct search bar selection ----
  const handleSearchSelect = (college: College | null) => {
    if (college) {
      const alreadySelected = searchResults.some(
        (c) => c.slug === college.slug,
      );
      if (!alreadySelected) {
        setSearchResults((prev) => [...prev, college]);
        // Fetch live details (ratings + review count) if not already loaded
        if (!colleges.some((full) => full.slug === college.slug)) {
          loadDetails(college.slug);
        }
      }
    }
  };

  const removeSearchResult = (slug: string) => {
    setSearchResults((prev) => prev.filter((c) => c.slug !== slug));
  };

  const searchResultsFull = searchResults.map(
    (c) =>
      details[c.slug] ?? colleges.find((full) => full.slug === c.slug) ?? c,
  );

  // ---- Compare feature ----
  const loadDetails = (slug: string) => {
    if (details[slug]) return;
    getCollege(slug)
      .then((full) => setDetails((prev) => ({ ...prev, [slug]: full })))
      .catch(() => {
        // Fall back to list data if detail fetch fails
      });
  };

  const handleCompareToggle = (college: College) => {
    const isSelected = selectedColleges.some((c) => c.slug === college.slug);
    if (!isSelected && selectedColleges.length >= MAX_COMPARE) return;

    if (isSelected) {
      setSelectedColleges((prev) =>
        prev.filter((c) => c.slug !== college.slug),
      );
    } else {
      setSelectedColleges((prev) => [...prev, college]);
      loadDetails(college.slug);
    }
  };

  const handleRemoveFromCompare = (slug: string) => {
    setSelectedColleges((prev) => prev.filter((c) => c.slug !== slug));
  };

  const isCollegeSelected = (college: College) =>
    selectedColleges.some((c) => c.slug === college.slug);

  const isCompareLimitReached = selectedColleges.length >= MAX_COMPARE;

  if (!FEATURE_FLAGS.isSearchEnabled) return <NotFound />;

  return (
    <Container id="search-page" sx={{ mt: 4, mb: 8 }}>
      <SearchHero onSearchSelect={handleSearchSelect} />

      {/* Direct Search Results Section */}
      {searchResultsFull.length > 0 && (
        <>
          <Typography
            variant="h5"
            component="h2"
            sx={{ mt: 4, mb: 3, fontWeight: 600, color: "text.primary" }}
          >
            Search Results
          </Typography>

          <Grid
            container
            spacing={2}
            component="ul"
            aria-label="Search results"
            sx={{ listStyle: "none", p: 0, mb: 4 }}
          >
            {searchResultsFull.map((college) => (
              <Grid
                key={college.slug}
                size={{ xs: 12, sm: 6, md: 4 }}
                component="li"
              >
                <Box sx={{ position: "relative", height: "100%" }}>
                  <CollegeCard
                    college={college}
                    onCompareToggle={handleCompareToggle}
                    isSelected={isCollegeSelected(college)}
                    isCompareDisabled={isCompareLimitReached}
                  />
                  <IconButton
                    onClick={() => removeSearchResult(college.slug)}
                    aria-label={`Remove ${college.name} from search results`}
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      bgcolor: "rgba(0,0,0,0.7)",
                      color: "white",
                      "&:hover": { bgcolor: "rgba(0,0,0,0.85)" },
                    }}
                  >
                    <CloseIcon fontSize="small" aria-hidden="true" />
                  </IconButton>
                </Box>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Main content area: Filter Sidebar + Results Grid */}
      <Typography
        ref={resultsHeadingRef}
        tabIndex={-1}
        variant="h5"
        component="h2"
        sx={{
          mt: 4,
          mb: 3,
          fontWeight: 600,
          color: "text.primary",
          scrollMarginTop: 96, // Below the sticky header
        }}
      >
        Explore Universities
      </Typography>
      <ScreenReaderAnnouncement message={announcement} />

      <Grid container spacing={4}>
        {/* Left Side: URL-synced Filter Sidebar */}
        <Grid size={{ xs: 12, md: 3 }}>
          <FilterSidebar
            currentFilters={currentFilters}
            onApply={handleApplyFilters}
          />
        </Grid>

        {/* Right Side: Results Grid */}
        <Grid size={{ xs: 12, md: 9 }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress color="primary" />
            </Box>
          ) : error ? (
            <Typography color="error" textAlign="center">
              {error}
            </Typography>
          ) : colleges.length === 0 ? (
            <Typography textAlign="center">
              No colleges match your filters.
            </Typography>
          ) : (
            <Grid
              container
              spacing={3}
              component="ul"
              aria-label="List of colleges"
              sx={{ listStyle: "none", p: 0 }}
            >
              {colleges.map((college) => (
                <Grid
                  key={college.slug}
                  size={{ xs: 12, sm: 6, lg: 4 }}
                  component="li"
                >
                  <CollegeCard
                    college={college}
                    onCompareToggle={handleCompareToggle}
                    isSelected={isCollegeSelected(college)}
                    isCompareDisabled={isCompareLimitReached}
                  />
                </Grid>
              ))}
            </Grid>
          )}
          {!error && total > PAGE_SIZE && (
            <Stack alignItems="center" spacing={1} sx={{ mt: 4 }}>
              <Pagination
                aria-label="Pages of colleges"
                count={Math.ceil(total / PAGE_SIZE)}
                page={page}
                color="primary"
                onChange={handlePageChange}
              />
              <Typography variant="body2" color="text.secondary">
                {total.toLocaleString("en-US")} colleges
              </Typography>
            </Stack>
          )}
        </Grid>
      </Grid>

      {/* Comparison Section */}
      {selectedColleges.length > 0 && (
        <Paper
          sx={{
            mt: 6,
            p: 3,
            bgcolor: "background.paper",
            border: "2px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography
            variant="h5"
            component="h2"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Compare ({selectedColleges.length})
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "text.secondary" }}
            aria-live="polite"
          >
            {isCompareLimitReached
              ? `You've added ${MAX_COMPARE} colleges. Remove one to add another.`
              : `Add up to ${MAX_COMPARE} colleges to compare.`}
          </Typography>

          <CompareTable
            colleges={selectedColleges.map((c) =>
              toCompareCollege(details[c.slug] ?? c),
            )}
            onRemove={handleRemoveFromCompare}
          />
        </Paper>
      )}
    </Container>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <Container sx={{ mt: 10, textAlign: "center" }}>
          <CircularProgress />
          <Typography sx={{ mt: 2 }}>Loading Search...</Typography>
        </Container>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
