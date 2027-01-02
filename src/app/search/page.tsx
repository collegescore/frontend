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
  Pagination,
  Stack,
  Paper,
  FormControl,
  Select,
} from "@mui/material";
import NotFound from "../not-found";
import { FEATURE_FLAGS } from "@/config/flag";
import SearchHero from "@/components/search/Hero";
import FilterSidebar from "@/components/search/FilterSidebar";
import { CompareBar, CompareBox } from "@/components/search/CompareTray";
import {
  MAX_COMPARE,
  parseCompareSlugs,
} from "@/components/search/CompareData";
import BasicButton from "@/components/common/BasicButton";
import CollegeCard from "@/components/common/CollegeCard";
import { College } from "@/types/college";
import { SearchFilters, SORT_OPTIONS } from "@/types/search_filters";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";
import { filterColleges, getFilteredCollegesCount } from "@/lib/api";
import { useColleges } from "@/lib/useColleges";
import { RESULTS_HEADING_ID } from "@/lib/useCollegeSearch";
import { useUserPreferences } from "@/lib/userPreferences";

const PAGE_SIZE = 12;

const NO_MATCHES = {
  search: "No colleges match your search and filters.",
  filters: "No colleges match your filters.",
};

const describeCount = (count: number) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? "college" : "colleges"}`;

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
  const [compareAnnouncement, setCompareAnnouncement] = useState("");
  // Full college records (with accessibility info), keyed by slug
  const compareSlugs = parseCompareSlugs(searchParams?.get("compare"));
  const details = useColleges(compareSlugs);

  const { preferences } = useUserPreferences();
  const lookingFor = preferences.lookingFor;

  // Parse URL params into a stable object, so that Compare clicks don't load the results again
  const q = searchParams?.get("q")?.trim() || "";
  const defaultSort =
    lookingFor.length > 0 && preferences.defaultSortBy === "a11y_high_low"
      ? "looking_for"
      : preferences.defaultSortBy || "a11y_high_low";
  const askedSort = searchParams?.get("sort_by") || defaultSort;
  const sort_by =
    askedSort === "looking_for" && lookingFor.length === 0
      ? "a11y_high_low"
      : askedSort;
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
  const has_autism_program = searchParams?.get("has_autism_program") === "true";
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
  const accommodations = searchParams?.get("accommodations") || "";
  const services = searchParams?.get("services") || "";
  const counseling = searchParams?.get("counseling") || "";
  const campus_services = searchParams?.get("campus_services") || "";
  const terrain = searchParams?.get("terrain") || "";
  const min_transit = Number(searchParams?.get("min_transit")) || 0;
  const min_walkability = Number(searchParams?.get("min_walkability")) || 0;
  const good_air_quality = searchParams?.get("good_air_quality") === "true";
  const has_sidewalk_map = searchParams?.get("has_sidewalk_map") === "true";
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
      accommodations,
      services,
      counseling,
      campus_services,
      terrain,
      min_transit,
      min_walkability,
      good_air_quality,
      has_sidewalk_map,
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
      accommodations,
      services,
      counseling,
      campus_services,
      terrain,
      min_transit,
      min_walkability,
      good_air_quality,
      has_sidewalk_map,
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
        filterColleges({
          ...currentFilters,
          looking_for: sort_by === "looking_for" ? lookingFor.join(",") : "",
          q,
          page,
          limit: PAGE_SIZE,
        }),
        getFilteredCollegesCount({ ...currentFilters, q }),
      ]);
      // Someone may have moved on to another page or filter by now
      if (request !== latestRequest.current) return;
      setColleges(data);
      setTotal(count);
      setAnnouncement(
        count === 0
          ? NO_MATCHES[q ? "search" : "filters"]
          : `${describeCount(count)}. Page ${page} of ${Math.ceil(count / PAGE_SIZE)} loaded.`,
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
  }, [currentFilters, sort_by, lookingFor, q, page]);

  useEffect(() => {
    if (!FEATURE_FLAGS.isSearchEnabled) return;
    loadData();
  }, [loadData]);

  const handleApplyFilters = (newFilters: SearchFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) params.set(key, value.toString());
    });
    if (q) params.set("q", q);
    // The address is newer than searchParams just after a Compare click
    const compare = new URLSearchParams(window.location.search).get("compare");
    if (compare) params.set("compare", compare);
    router.push(`/search?${params.toString()}`, { scroll: false });
  };

  const clearSearch = () => {
    const params = new URLSearchParams(window.location.search);
    params.delete("q");
    params.delete("page");
    router.push(`/search?${params.toString()}`, { scroll: false });
    resultsHeadingRef.current?.focus();
  };

  const handlePageChange = (_event: unknown, newPage: number) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.set("page", String(newPage));
    router.push(`/search?${params.toString()}`, { scroll: false });
    // The results are above the page buttons
    resultsHeadingRef.current?.focus();
  };

  // ---- Compare feature ----
  // The picks are kept in the address, so they survive a reload and "Back"
  const picks = compareSlugs.map((slug) => ({
    slug,
    name:
      [details[slug], ...colleges].find((c) => c?.slug === slug)?.name ?? slug,
  }));

  const toggleCompare = (slug: string, name: string) => {
    // The address is newer than searchParams after two quick clicks
    const params = new URLSearchParams(window.location.search);
    const current = parseCompareSlugs(params.get("compare"));
    const isSelected = current.includes(slug);
    if (!isSelected && current.length >= MAX_COMPARE) return;

    const next = isSelected
      ? current.filter((other) => other !== slug)
      : [...current, slug];
    if (next.length > 0) params.set("compare", next.join(","));
    else params.delete("compare");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      query ? `/search?${query}` : "/search",
    );
    setCompareAnnouncement(
      `${name} ${isSelected ? "removed" : "added"}. ${next.length} of ${MAX_COMPARE} colleges selected to compare.`,
    );
  };

  const handleCompareToggle = (college: College) =>
    toggleCompare(college.slug, college.name);

  const handleRemovePick = (slug: string) =>
    toggleCompare(slug, picks.find((pick) => pick.slug === slug)?.name ?? slug);

  const isCollegeSelected = (college: College) =>
    compareSlugs.includes(college.slug);

  const isCompareLimitReached = compareSlugs.length >= MAX_COMPARE;

  if (!FEATURE_FLAGS.isSearchEnabled) return <NotFound />;

  return (
    <Container
      id="search-page"
      sx={{
        mt: 4,
        mb: 8,
        // Keeps the focused control clear of the sticky header and bar
        "& a, & button, & input, & [role='combobox']": {
          scrollMarginBlock: "96px",
        },
      }}
    >
      <SearchHero />

      {/* Main content area: Filter Sidebar + Results Grid */}
      <ScreenReaderAnnouncement message={announcement} />
      <ScreenReaderAnnouncement message={compareAnnouncement} />

      <Grid container spacing={4} sx={{ mt: 3 }}>
        {/* Left Side: Rank By, Compare (when 2+ selected), and URL-synced Filter Sidebar */}
        <Grid size={{ xs: 12, md: 3 }}>
          <Paper
            component="section"
            aria-labelledby="rank-by-title"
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
              id="rank-by-title"
              variant="h6"
              component="h2"
              sx={{ mb: 1.5, fontWeight: 700 }}
            >
              Rank By
            </Typography>
            <FormControl fullWidth>
              <Select
                native
                inputProps={{
                  id: "sort-by-select",
                  "aria-labelledby": "rank-by-title",
                }}
                value={sort_by}
                onChange={(e) =>
                  handleApplyFilters({
                    ...currentFilters,
                    sort_by: e.target.value,
                  })
                }
              >
                {lookingFor.length > 0 && (
                  <option value="looking_for">
                    What I&rsquo;m looking for first
                  </option>
                )}
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </FormControl>
          </Paper>
          {picks.length >= 2 && (
            <CompareBox picks={picks} onRemove={handleRemovePick} />
          )}
          <FilterSidebar
            currentFilters={currentFilters}
            onApply={handleApplyFilters}
            resultCount={loading || error ? null : total}
            onShowResults={() => resultsHeadingRef.current?.focus()}
          />
        </Grid>

        {/* Right Side: Results Grid */}
        <Grid size={{ xs: 12, md: 9 }}>
          <Typography
            ref={resultsHeadingRef}
            id={RESULTS_HEADING_ID}
            tabIndex={-1}
            variant="h6"
            component="h2"
            sx={{
              mb: 2,
              fontWeight: 600,
              color: "text.primary",
              scrollMarginTop: 96, // Below the sticky header
            }}
          >
            {loading
              ? "Loading colleges…"
              : error
                ? "Colleges could not be loaded"
                : `${describeCount(total)}${q ? ` for “${q}”` : ""}`}
          </Typography>
          {sort_by === "looking_for" && total > 0 && !loading && !error && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Colleges we know have what you&rsquo;re looking for are first.
              Others may have it too.
            </Typography>
          )}
          {q && (
            <BasicButton
              text="Clear search"
              variant="outlined"
              onClick={clearSearch}
              sx={{ mb: 2 }}
            />
          )}
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress color="primary" aria-label="Loading colleges" />
            </Box>
          ) : error ? (
            <Typography role="alert" color="error" textAlign="center">
              {error}
            </Typography>
          ) : colleges.length === 0 ? (
            <Typography textAlign="center">
              {NO_MATCHES[q ? "search" : "filters"]}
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
                    activeFilters={currentFilters}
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
            </Stack>
          )}
        </Grid>
      </Grid>

      <CompareBar picks={picks} />
    </Container>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <Container role="status" sx={{ mt: 10, textAlign: "center" }}>
          <CircularProgress aria-hidden="true" />
          <Typography sx={{ mt: 2 }}>Loading Search...</Typography>
        </Container>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
