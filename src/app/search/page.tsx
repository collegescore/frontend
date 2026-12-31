"use client";

import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  Suspense,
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
import { filterColleges, getCollege } from "@/lib/api";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedColleges, setSelectedColleges] = useState<College[]>([]);
  const [searchResults, setSearchResults] = useState<College[]>([]);
  // Full college records (with accessibility info), keyed by slug
  const [details, setDetails] = useState<Record<string, College>>({});

  // Parse URL params into a stable object so FilterSidebar doesn't reset unapplied edits on Compare clicks
  const currentFilters = useMemo(
    () => ({
      sort_by: searchParams?.get("sort_by") || "a11y_high_low",
      state: searchParams?.get("state") || "",
      has_disability_cultural_center:
        searchParams?.get("has_disability_cultural_center") === "true",
      min_safety: Number(searchParams?.get("min_safety")) || 0,
      min_inclusivity: Number(searchParams?.get("min_inclusivity")) || 0,
    }),
    [searchParams],
  );

  const loadData = useCallback(async () => {
    if (!FEATURE_FLAGS.isSearchEnabled) return;
    setLoading(true);
    try {
      const data = await filterColleges(currentFilters);
      setColleges(data);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "We're having trouble loading the colleges right now.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [currentFilters]);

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
        variant="h5"
        component="h2"
        sx={{ mt: 4, mb: 3, fontWeight: 600, color: "text.primary" }}
      >
        Explore Universities
      </Typography>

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
