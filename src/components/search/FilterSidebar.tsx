"use client";

import TextLink from "@/components/common/TextLink";
import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  FormControl,
  FormControlLabel,
  FormGroup,
  Checkbox,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Divider,
  Paper,
  Autocomplete,
  TextField,
  Stack,
} from "@mui/material";
import BasicButton from "../common/BasicButton";
import US_STATES from "@/lib/usStatesList";
import { SearchFilters } from "@/types/search_filters";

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
  min_a11y: 0,
  min_safety: 0,
  min_inclusivity: 0,
};

interface FilterSidebarProps {
  currentFilters: SearchFilters;
  onApply: (filters: SearchFilters) => void;
}

export default function FilterSidebar({
  currentFilters,
  onApply,
}: FilterSidebarProps) {
  /**
   * We use 'pendingFilters' as a local staging state.
   * This allows the user to make multiple changes (e.g., sliding sliders
   * and picking a state) without triggering a backend API call on every click.
   * The changes are only "committed" to the parent component when they click 'Apply'.
   */
  const [pendingFilters, setPendingFilters] = useState(currentFilters);

  // Sync internal pendingFilters if URL changes (e.g. browser back button)
  useEffect(() => {
    setPendingFilters(currentFilters);
  }, [currentFilters]);

  const handleChange = <K extends keyof SearchFilters>(
    field: K,
    value: SearchFilters[K],
  ) => {
    setPendingFilters((prev) => ({ ...prev, [field]: value }));
  };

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
        component="h3"
        sx={{ mb: 2, fontWeight: 700 }}
      >
        Filters
      </Typography>

      <Box component="form" noValidate>
        <FormControl fullWidth sx={{ mb: 2.5 }}>
          <InputLabel id="sort-by-label">Sort By</InputLabel>
          <Select
            labelId="sort-by-label"
            id="sort-by-select"
            label="Sort By"
            value={pendingFilters.sort_by}
            onChange={(e) => handleChange("sort_by", e.target.value)}
          >
            <MenuItem value="a11y_high_low">Accessibility High to Low</MenuItem>
            <MenuItem value="alphabetical">Name: A to Z</MenuItem>
          </Select>
        </FormControl>

        <FormControlLabel
          sx={{ mb: 2.5, alignItems: "flex-start" }}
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
          aria-label="Filter by state abbreviation"
        />

        <FormControl fullWidth sx={{ mb: 2.5 }}>
          <InputLabel id="school-type-label">Institution Type</InputLabel>
          <Select
            labelId="school-type-label"
            id="school-type-select"
            label="Institution Type"
            value={pendingFilters.school_type}
            onChange={(e) => handleChange("school_type", e.target.value)}
          >
            <MenuItem value="">All types</MenuItem>
            <MenuItem value="4-year">4-year</MenuItem>
            <MenuItem value="2-year">2-year</MenuItem>
            <MenuItem value="Certificate">Certificate</MenuItem>
            <MenuItem value="Graduate">Graduate</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth sx={{ mb: 2.5 }}>
          <InputLabel id="school-ownership-label">Control</InputLabel>
          <Select
            labelId="school-ownership-label"
            id="school-ownership-select"
            label="Control"
            value={pendingFilters.school_ownership}
            onChange={(e) => handleChange("school_ownership", e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="Public">Public</MenuItem>
            <MenuItem value="Private nonprofit">Private nonprofit</MenuItem>
            <MenuItem value="Private for-profit">Private for-profit</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth sx={{ mb: 2.5 }}>
          <InputLabel id="campus-size-label">Campus Size</InputLabel>
          <Select
            labelId="campus-size-label"
            id="campus-size-select"
            label="Campus Size"
            value={pendingFilters.campus_size}
            onChange={(e) => handleChange("campus_size", e.target.value)}
          >
            <MenuItem value="">Any size</MenuItem>
            <MenuItem value="very_small">Very small (under 1,500)</MenuItem>
            <MenuItem value="small">Small (1,500–5,000)</MenuItem>
            <MenuItem value="medium">Medium (5,000–15,000)</MenuItem>
            <MenuItem value="large">Large (15,000–25,000)</MenuItem>
            <MenuItem value="very_large">Very large (25,000+)</MenuItem>
          </Select>
        </FormControl>

        <Divider sx={{ my: 2.5 }} />

        <Box component="fieldset" sx={{ border: "none", p: 0, m: 0 }}>
          <Typography
            component="legend"
            variant="subtitle2"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Campus Centers &amp; Programs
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
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Specialized Programs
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
            <Typography variant="body2" sx={{ pl: 4, mb: 1 }}>
              Sources:{" "}
              <TextLink href="https://thinkcollege.net/college-search">
                Think College
              </TextLink>
              , Federal Student Aid, and CeDaR.{" "}
              <TextLink href="/resources">More about these sites</TextLink>
            </Typography>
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
            onChange={(_, val) =>
              handleChange("min_inclusivity", Array.isArray(val) ? val[0] : val)
            }
          />
        </Box>

        <Stack spacing={1.5} sx={{ mt: 4 }}>
          <BasicButton
            text="Apply Filters"
            onClick={() => onApply(pendingFilters)}
            fullWidth
          />
          <BasicButton
            text="Reset Filters"
            color="grayscale"
            variant="outlined"
            onClick={() => {
              setPendingFilters(DEFAULT_FILTERS);
              onApply(DEFAULT_FILTERS);
            }}
            fullWidth
          />
        </Stack>
      </Box>
    </Paper>
  );
}
