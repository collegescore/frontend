"use client";

import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  Box,
  Typography,
  FormControl,
  FormControlLabel,
  FormGroup,
  Checkbox,
  InputLabel,
  Select,
  Slider,
  Divider,
  Paper,
  Autocomplete,
  TextField,
  Stack,
} from "@mui/material";
import BasicButton from "../common/BasicButton";
import TextLink from "../common/TextLink";
import US_STATES from "@/lib/usStatesList";
import { SearchFilters } from "@/types/search_filters";
import { useUserPreferences } from "@/lib/userPreferences";

const DEFAULT_FILTERS: SearchFilters = {
  sort_by: "a11y_high_low",
  state: "",
  has_detailed_info: false,
  school_type: "",
  school_ownership: "",
  campus_size: "",
  has_disability_cultural_center: false,
  has_deaf_culture_center: false,
  has_asl_program: false,
  has_disability_studies_program: false,
  has_deaf_studies_program: false,
  has_braille_courses: false,
  has_autism_program: false,
  has_deaf_hoh_program: false,
  has_intellectual_disability_program: false,
  has_ld_adhd_program: false,
  has_disability_coaching: false,
  has_disability_tutoring: false,
  has_disability_testing: false,
  terrain: "",
  min_transit: 0,
  min_walkability: 0,
  good_air_quality: false,
  has_sidewalk_map: false,
  min_a11y: 0,
  min_safety: 0,
  min_inclusivity: 0,
};

// Several quick choices, or dragging a slider, make one search instead of many
const APPLY_DELAY = 400;

interface FilterSidebarProps {
  currentFilters: SearchFilters;
  onApply: (filters: SearchFilters) => void;
  /** How many colleges match, or null while that is loading */
  resultCount: number | null;
  onShowResults: () => void;
}

export default function FilterSidebar({
  currentFilters,
  onApply,
  resultCount,
  onShowResults,
}: FilterSidebarProps) {
  // What the controls show. The address catches up a moment later.
  const [pendingFilters, setPendingFilters] = useState(currentFilters);
  const [isOpen, setIsOpen] = useState(false);
  const { preferences } = useUserPreferences();
  const wanted = preferences.lookingFor;
  const activeCount = (
    Object.keys(DEFAULT_FILTERS) as (keyof SearchFilters)[]
  ).filter((key) => key !== "sort_by" && pendingFilters[key]).length;
  const latest = useRef(currentFilters);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The filters last applied, until the address has them too
  const awaited = useRef("");
  const applyRef = useRef(onApply);
  useEffect(() => {
    applyRef.current = onApply;
  }, [onApply]);

  const show = (filters: SearchFilters) => {
    latest.current = filters;
    setPendingFilters(filters);
  };

  // Follow the address when it changes some other way, such as the Back button
  useEffect(() => {
    // An address from before the latest choice would undo that choice
    if (timer.current) return;
    if (awaited.current && awaited.current !== JSON.stringify(currentFilters))
      return;
    awaited.current = "";
    latest.current = currentFilters;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is outside React
    setPendingFilters(currentFilters);
  }, [currentFilters]);

  useEffect(() => {
    const forget = () => {
      clearTimeout(timer.current);
      timer.current = undefined;
      awaited.current = "";
    };
    window.addEventListener("popstate", forget);
    return () => {
      forget();
      window.removeEventListener("popstate", forget);
    };
  }, []);

  const apply = (filters: SearchFilters, delay: number) => {
    show(filters);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      awaited.current = JSON.stringify(filters);
      applyRef.current(filters);
    }, delay);
  };

  const handleChange = <K extends keyof SearchFilters>(
    field: K,
    value: SearchFilters[K],
  ) => apply({ ...latest.current, [field]: value }, APPLY_DELAY);

  return (
    <Paper
      component="aside"
      role="search"
      aria-labelledby="filter-title"
      sx={{
        p: 3,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
      }}
      elevation={0}
    >
      <Typography
        id="filter-title"
        variant="h6"
        component="h2"
        sx={{ mb: 1, fontWeight: 700 }}
      >
        Filters
      </Typography>
      {/* On small screens the filters start closed, so the schools are in reach */}
      <BasicButton
        text={`${isOpen ? "Hide" : "Show"} filters${activeCount ? ` (${activeCount} on)` : ""}`}
        variant="outlined"
        aria-expanded={isOpen}
        aria-controls="filter-panel"
        onClick={() => setIsOpen(!isOpen)}
        fullWidth
        sx={{ display: { md: "none" } }}
      />

      <Box
        id="filter-panel"
        component="form"
        noValidate
        sx={{
          display: { xs: isOpen ? "block" : "none", md: "block" },
          mt: { xs: 2, md: 0 },
        }}
      >
        <Typography variant="body2" sx={{ mb: 2 }}>
          <TextLink href="/account?tab=settings">
            {wanted.length > 0 ? "Change" : "Choose"} what I&rsquo;m looking for
          </TextLink>
        </Typography>

        <Box component="fieldset" sx={{ border: "none", p: 0, m: 0 }}>
          <Typography
            component="legend"
            variant="subtitle2"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Specialized Disability Programs
          </Typography>
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_autism_program}
                  onChange={(e) =>
                    handleChange("has_autism_program", e.target.checked)
                  }
                />
              }
              label="Autism programs / courses"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_deaf_hoh_program}
                  onChange={(e) =>
                    handleChange("has_deaf_hoh_program", e.target.checked)
                  }
                />
              }
              label="Deaf / Hard of Hearing programs"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_intellectual_disability_program}
                  onChange={(e) =>
                    handleChange(
                      "has_intellectual_disability_program",
                      e.target.checked,
                    )
                  }
                />
              }
              label="Intellectual disability programs"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_ld_adhd_program}
                  onChange={(e) =>
                    handleChange("has_ld_adhd_program", e.target.checked)
                  }
                />
              }
              label="Learning disability / ADHD programs"
            />
          </FormGroup>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box component="fieldset" sx={{ border: "none", p: 0, m: 0 }}>
          <Typography
            component="legend"
            variant="subtitle2"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Disability Support Services
          </Typography>
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_disability_coaching}
                  onChange={(e) =>
                    handleChange("has_disability_coaching", e.target.checked)
                  }
                />
              }
              label="Disability coaching services"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_disability_tutoring}
                  onChange={(e) =>
                    handleChange("has_disability_tutoring", e.target.checked)
                  }
                />
              }
              label="Disability-specific tutoring"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_disability_testing}
                  onChange={(e) =>
                    handleChange("has_disability_testing", e.target.checked)
                  }
                />
              }
              label="Diagnostic / documentation testing"
            />
          </FormGroup>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box component="fieldset" sx={{ border: "none", p: 0, m: 0 }}>
          <Typography
            component="legend"
            variant="subtitle2"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Disability Centers &amp; Courses
          </Typography>
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_disability_cultural_center}
                  onChange={(e) =>
                    handleChange(
                      "has_disability_cultural_center",
                      e.target.checked,
                    )
                  }
                />
              }
              label="Disability Cultural Center"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_deaf_culture_center}
                  onChange={(e) =>
                    handleChange("has_deaf_culture_center", e.target.checked)
                  }
                />
              }
              label="Deaf Culture Center"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_asl_program}
                  onChange={(e) =>
                    handleChange("has_asl_program", e.target.checked)
                  }
                />
              }
              label="American Sign Language (ASL) program"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_disability_studies_program}
                  onChange={(e) =>
                    handleChange(
                      "has_disability_studies_program",
                      e.target.checked,
                    )
                  }
                />
              }
              label="Disability Studies program"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_deaf_studies_program}
                  onChange={(e) =>
                    handleChange("has_deaf_studies_program", e.target.checked)
                  }
                />
              }
              label="Deaf Studies courses / program"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={pendingFilters.has_braille_courses}
                  onChange={(e) =>
                    handleChange("has_braille_courses", e.target.checked)
                  }
                />
              }
              label="Braille courses"
            />
          </FormGroup>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box component="fieldset" sx={{ border: "none", p: 0, m: 0 }}>
          <Typography
            component="legend"
            variant="subtitle2"
            sx={{ mb: 1.5, fontWeight: 600 }}
          >
            Physical &amp; City Accessibility
          </Typography>

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="terrain-select" shrink>
              Campus Terrain
            </InputLabel>
            <Select
              native
              notched
              label="Campus Terrain"
              inputProps={{ id: "terrain-select" }}
              value={pendingFilters.terrain}
              onChange={(e) => handleChange("terrain", e.target.value)}
            >
              <option value="">Any terrain</option>
              <option value="flat">Mostly flat</option>
              <option value="flat_or_gentle">Flat or gentle slopes</option>
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="min-transit-select" shrink>
              Min. Transit Accessibility
            </InputLabel>
            <Select
              native
              notched
              label="Min. Transit Accessibility"
              inputProps={{ id: "min-transit-select" }}
              value={pendingFilters.min_transit}
              onChange={(e) =>
                handleChange("min_transit", Number(e.target.value) || 0)
              }
            >
              <option value={0}>Any transit score</option>
              <option value={50}>50+ (Good)</option>
              <option value={75}>75+ (Excellent)</option>
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="min-walkability-select" shrink>
              Min. Walkability Score
            </InputLabel>
            <Select
              native
              notched
              label="Min. Walkability Score"
              inputProps={{ id: "min-walkability-select" }}
              value={pendingFilters.min_walkability}
              onChange={(e) =>
                handleChange("min_walkability", Number(e.target.value) || 0)
              }
            >
              <option value={0}>Any walkability</option>
              <option value={50}>50+ (Somewhat walkable)</option>
              <option value={70}>70+ (Very walkable)</option>
              <option value={90}>90+ (Walker&rsquo;s paradise)</option>
            </Select>
          </FormControl>

          <FormGroup>
            <FormControlLabel
              sx={{ alignItems: "flex-start" }}
              control={
                <Checkbox
                  checked={pendingFilters.good_air_quality}
                  onChange={(e) =>
                    handleChange("good_air_quality", e.target.checked)
                  }
                  sx={{ mt: -0.5 }}
                />
              }
              label="Good air quality (median AQI ≤ 50)"
            />
            <FormControlLabel
              sx={{ alignItems: "flex-start" }}
              control={
                <Checkbox
                  checked={pendingFilters.has_sidewalk_map}
                  onChange={(e) =>
                    handleChange("has_sidewalk_map", e.target.checked)
                  }
                  sx={{ mt: -0.5 }}
                />
              }
              label="Accessible sidewalk map available"
            />
            <FormControlLabel
              sx={{ alignItems: "flex-start" }}
              control={
                <Checkbox
                  checked={pendingFilters.has_detailed_info}
                  onChange={(e) =>
                    handleChange("has_detailed_info", e.target.checked)
                  }
                  sx={{ mt: -0.5 }}
                />
              }
              label="Only show schools with detailed accessibility info"
            />
          </FormGroup>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box component="fieldset" sx={{ border: "none", p: 0, m: 0 }}>
          <Typography
            component="legend"
            variant="subtitle2"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Minimum Scores
          </Typography>

          {/* Minimum Accessibility Slider */}
          <Typography
            id="min-a11y-label"
            component="p"
            variant="subtitle2"
            sx={{ mb: 1 }}
          >
            Min. Accessibility Score
          </Typography>
          <Slider
            value={pendingFilters.min_a11y}
            step={0.5}
            min={0}
            max={5}
            marks
            valueLabelDisplay="auto"
            aria-labelledby="min-a11y-label"
            getAriaValueText={(v) => (v === 0 ? "Any score" : `${v} out of 5`)}
            onChange={(_, val) =>
              handleChange("min_a11y", Array.isArray(val) ? val[0] : val)
            }
          />

          {/* Minimum Safety Slider - Structurally Linked */}
          <Typography
            id="min-safety-label"
            component="p"
            variant="subtitle2"
            sx={{ mt: 3, mb: 1 }}
          >
            Min. Safety Score
          </Typography>
          <Slider
            value={pendingFilters.min_safety}
            step={0.5}
            min={0}
            max={5}
            marks
            valueLabelDisplay="auto"
            aria-labelledby="min-safety-label"
            getAriaValueText={(v) => (v === 0 ? "Any score" : `${v} out of 5`)}
            onChange={(_, val) =>
              handleChange("min_safety", Array.isArray(val) ? val[0] : val)
            }
          />

          {/* Minimum Inclusivity Slider */}
          <Typography
            id="min-inclusivity-label"
            component="p"
            variant="subtitle2"
            sx={{ mt: 3, mb: 1 }}
          >
            Min. Inclusivity Score
          </Typography>
          <Slider
            value={pendingFilters.min_inclusivity}
            step={0.5}
            min={0}
            max={5}
            marks
            valueLabelDisplay="auto"
            aria-labelledby="min-inclusivity-label"
            getAriaValueText={(v) => (v === 0 ? "Any score" : `${v} out of 5`)}
            onChange={(_, val) =>
              handleChange("min_inclusivity", Array.isArray(val) ? val[0] : val)
            }
          />
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box component="fieldset" sx={{ border: "none", p: 0, m: 0 }}>
          <Typography
            component="legend"
            variant="subtitle2"
            sx={{ mb: 1.5, fontWeight: 600 }}
          >
            Location &amp; School Basics
          </Typography>

          <Autocomplete
            id="state-search-select"
            options={US_STATES}
            value={pendingFilters.state || null}
            onChange={(_, val) => handleChange("state", val || "")}
            renderInput={(params) => (
              <TextField
                {...params}
                label="State"
                placeholder="Search state (e.g. CA)"
              />
            )}
            sx={{ mb: 2.5 }}
          />

          <FormControl fullWidth sx={{ mb: 2.5 }}>
            <InputLabel htmlFor="school-type-select" shrink>
              Institution Type
            </InputLabel>
            <Select
              native
              notched
              label="Institution Type"
              inputProps={{ id: "school-type-select" }}
              value={pendingFilters.school_type}
              onChange={(e) => handleChange("school_type", e.target.value)}
            >
              <option value="">All types</option>
              <option value="4-year">4-year</option>
              <option value="2-year">2-year</option>
              <option value="Certificate">Certificate</option>
              <option value="Graduate">Graduate</option>
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ mb: 2.5 }}>
            <InputLabel htmlFor="school-ownership-select" shrink>
              Control
            </InputLabel>
            <Select
              native
              notched
              label="Control"
              inputProps={{ id: "school-ownership-select" }}
              value={pendingFilters.school_ownership}
              onChange={(e) => handleChange("school_ownership", e.target.value)}
            >
              <option value="">All</option>
              <option value="Public">Public</option>
              <option value="Private nonprofit">Private nonprofit</option>
              <option value="Private for-profit">Private for-profit</option>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel htmlFor="campus-size-select" shrink>
              Campus Size
            </InputLabel>
            <Select
              native
              notched
              label="Campus Size"
              inputProps={{ id: "campus-size-select" }}
              value={pendingFilters.campus_size}
              onChange={(e) => handleChange("campus_size", e.target.value)}
            >
              <option value="">Any size</option>
              <option value="very_small">Very small (under 1,500)</option>
              <option value="small">Small (1,500–5,000)</option>
              <option value="medium">Medium (5,000–15,000)</option>
              <option value="large">Large (15,000–25,000)</option>
              <option value="very_large">Very large (25,000+)</option>
            </Select>
          </FormControl>
        </Box>

        <Stack spacing={1.5} sx={{ mt: 4 }}>
          <BasicButton
            text={
              resultCount
                ? `Show ${resultCount.toLocaleString("en-US")} ${resultCount === 1 ? "college" : "colleges"}`
                : "Show results"
            }
            onClick={() => {
              // Close first, so that the page doesn't move after the jump
              flushSync(() => setIsOpen(false));
              onShowResults();
            }}
            fullWidth
          />
          <BasicButton
            text="Reset Filters"
            color="grayscale"
            variant="outlined"
            onClick={() =>
              apply(
                {
                  ...DEFAULT_FILTERS,
                  sort_by:
                    wanted.length > 0 ? "looking_for" : DEFAULT_FILTERS.sort_by,
                },
                0,
              )
            }
            fullWidth
          />
        </Stack>
      </Box>
    </Paper>
  );
}
