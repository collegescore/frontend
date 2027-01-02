"use client";

import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  Box,
  ButtonBase,
  Collapse,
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
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import BasicButton from "../common/BasicButton";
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
  accommodations: "",
  services: "",
  counseling: "",
  campus_services: "",
  terrain: "",
  min_transit: 0,
  min_walkability: 0,
  good_air_quality: false,
  has_sidewalk_map: false,
  min_a11y: 0,
  min_safety: 0,
  min_inclusivity: 0,
};

const CEDAR_EXTRA_SERVICES = [
  { key: "mentoring", label: "Mentoring for disabled students" },
  { key: "transition_program", label: "Dedicated transition / orientation" },
  { key: "social_supports", label: "Social navigation / peer supports" },
  { key: "pca_referrals", label: "Personal care attendant (PCA) referrals" },
  { key: "equipment_repair", label: "Equipment repair services / referrals" },
] as const;

const CEDAR_ACCOMMODATIONS = [
  { key: "interpreters", label: "Sign language interpreters" },
  { key: "cart", label: "CART or C-Print captioning" },
  { key: "assistive_tech", label: "Assistive technology" },
  { key: "housing", label: "Residence hall accommodations" },
  { key: "dietary", label: "Dietary / meal plan accommodations" },
  { key: "service_animals", label: "Service or emotional support animals" },
  { key: "priority_registration", label: "Priority registration" },
  { key: "reduced_courseload", label: "Reduced courseload" },
  { key: "course_substitutions", label: "Course substitutions" },
  { key: "medical_leave", label: "Medical leave" },
  { key: "internships", label: "Internship / field placement accommodations" },
  { key: "study_abroad", label: "Study abroad accommodations" },
] as const;

const CEDAR_COUNSELING = [
  { key: "long_term", label: "Long-term counseling" },
  { key: "crisis_line", label: "24/7 mental health / crisis line" },
  { key: "support_groups", label: "Support groups" },
  { key: "peer_counselors", label: "Peer counselors or peer supports" },
  { key: "online_mental_health", label: "Online mental health supports" },
] as const;

const IPEDS_CAMPUS_SERVICES = [
  { key: "on_campus_housing", label: "On-campus housing" },
  { key: "distance_courses", label: "Online / distance courses" },
  { key: "distance_programs", label: "Online degree programs" },
  { key: "academic_counseling", label: "Academic counseling" },
  { key: "placement_services", label: "Career / placement services" },
] as const;

const CSV_FIELDS = new Set<keyof SearchFilters>([
  "accommodations",
  "services",
  "counseling",
  "campus_services",
]);

const splitCsv = (csv: string): string[] =>
  csv
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

const toggleCsvValue = (
  csv: string,
  value: string,
  checked: boolean,
): string => {
  const current = new Set(splitCsv(csv));
  if (checked) current.add(value);
  else current.delete(value);
  return Array.from(current).join(",");
};

// Several quick choices, or dragging a slider, make one search instead of many
const APPLY_DELAY = 400;

interface FilterSectionProps {
  id: string;
  title: string;
  activeCount: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function FilterSection({
  id,
  title,
  activeCount,
  defaultOpen = false,
  children,
}: FilterSectionProps) {
  const [open, setOpen] = useState(defaultOpen || activeCount > 0);
  const panelId = `${id}-panel`;

  return (
    <Box>
      <ButtonBase
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        sx={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          textAlign: "left",
          py: 0.75,
          borderRadius: 1,
          "&:focus-visible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: "2px",
          },
        }}
      >
        <Typography
          component="span"
          variant="subtitle2"
          sx={{ fontWeight: 600, color: "text.primary" }}
        >
          {title}
          {activeCount > 0 && (
            <Box
              component="span"
              sx={{
                ml: 0.75,
                fontSize: "0.75rem",
                fontWeight: 700,
                color: "primary.main",
              }}
            >
              ({activeCount})
            </Box>
          )}
        </Typography>
        <ExpandMoreIcon
          fontSize="small"
          aria-hidden="true"
          sx={{
            color: "text.secondary",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 150ms ease",
            flexShrink: 0,
          }}
        />
      </ButtonBase>
      <Collapse in={open} unmountOnExit>
        <Box
          id={panelId}
          component="fieldset"
          aria-label={title}
          sx={{ border: "none", p: 0, m: 0, pt: 1.25 }}
        >
          {children}
        </Box>
      </Collapse>
    </Box>
  );
}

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
  ).reduce((sum, key) => {
    if (key === "sort_by") return sum;
    const val = pendingFilters[key];
    if (CSV_FIELDS.has(key) && typeof val === "string") {
      return sum + splitCsv(val).length;
    }
    return sum + (val ? 1 : 0);
  }, 0);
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

  const handleCsvToggle = (
    field: "accommodations" | "services" | "counseling" | "campus_services",
    key: string,
    checked: boolean,
  ) =>
    handleChange(
      field,
      toggleCsvValue(latest.current[field] as string, key, checked),
    );

  const selectedServices = new Set(splitCsv(pendingFilters.services));
  const selectedAccommodations = new Set(
    splitCsv(pendingFilters.accommodations),
  );
  const selectedCounseling = new Set(splitCsv(pendingFilters.counseling));
  const selectedCampusServices = new Set(
    splitCsv(pendingFilters.campus_services),
  );

  const basicsCount = [
    pendingFilters.state,
    pendingFilters.school_type,
    pendingFilters.school_ownership,
    pendingFilters.campus_size,
  ].filter(Boolean).length;

  const scoresCount = [
    pendingFilters.min_a11y > 0,
    pendingFilters.min_safety > 0,
    pendingFilters.min_inclusivity > 0,
  ].filter(Boolean).length;

  const supportServicesCount =
    [
      pendingFilters.has_disability_coaching,
      pendingFilters.has_disability_tutoring,
      pendingFilters.has_disability_testing,
    ].filter(Boolean).length + selectedServices.size;

  const specializedProgramsCount = [
    pendingFilters.has_autism_program,
    pendingFilters.has_deaf_hoh_program,
    pendingFilters.has_intellectual_disability_program,
    pendingFilters.has_ld_adhd_program,
  ].filter(Boolean).length;

  const centersAndCoursesCount = [
    pendingFilters.has_disability_cultural_center,
    pendingFilters.has_deaf_culture_center,
    pendingFilters.has_asl_program,
    pendingFilters.has_disability_studies_program,
    pendingFilters.has_deaf_studies_program,
    pendingFilters.has_braille_courses,
  ].filter(Boolean).length;

  const physicalCount = [
    pendingFilters.terrain,
    pendingFilters.min_transit > 0,
    pendingFilters.min_walkability > 0,
    pendingFilters.good_air_quality,
    pendingFilters.has_sidewalk_map,
    pendingFilters.has_detailed_info,
  ].filter(Boolean).length;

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
          mt: { xs: 2, md: 1 },
        }}
      >
        <FilterSection
          id="filter-basics"
          title="Location & School Basics"
          activeCount={basicsCount}
        >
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
        </FilterSection>

        <Divider sx={{ my: 2 }} />

        <FilterSection
          id="filter-scores"
          title="Minimum Scores"
          activeCount={scoresCount}
        >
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
        </FilterSection>

        <Divider sx={{ my: 2 }} />

        <FilterSection
          id="filter-services"
          title="Disability Support Services"
          activeCount={supportServicesCount}
        >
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
            {CEDAR_EXTRA_SERVICES.map(({ key, label }) => (
              <FormControlLabel
                key={key}
                control={
                  <Checkbox
                    checked={selectedServices.has(key)}
                    onChange={(e) =>
                      handleCsvToggle("services", key, e.target.checked)
                    }
                  />
                }
                label={label}
              />
            ))}
          </FormGroup>
        </FilterSection>

        <Divider sx={{ my: 2 }} />

        <FilterSection
          id="filter-accommodations"
          title="Accommodations"
          activeCount={selectedAccommodations.size}
        >
          <FormGroup>
            {CEDAR_ACCOMMODATIONS.map(({ key, label }) => (
              <FormControlLabel
                key={key}
                control={
                  <Checkbox
                    checked={selectedAccommodations.has(key)}
                    onChange={(e) =>
                      handleCsvToggle("accommodations", key, e.target.checked)
                    }
                  />
                }
                label={label}
              />
            ))}
          </FormGroup>
        </FilterSection>

        <Divider sx={{ my: 2 }} />

        <FilterSection
          id="filter-counseling"
          title="Counseling & Mental Health"
          activeCount={selectedCounseling.size}
        >
          <FormGroup>
            {CEDAR_COUNSELING.map(({ key, label }) => (
              <FormControlLabel
                key={key}
                control={
                  <Checkbox
                    checked={selectedCounseling.has(key)}
                    onChange={(e) =>
                      handleCsvToggle("counseling", key, e.target.checked)
                    }
                  />
                }
                label={label}
              />
            ))}
          </FormGroup>
        </FilterSection>

        <Divider sx={{ my: 2 }} />

        <FilterSection
          id="filter-programs"
          title="Specialized Disability Programs"
          activeCount={specializedProgramsCount}
        >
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
        </FilterSection>

        <Divider sx={{ my: 2 }} />

        <FilterSection
          id="filter-centers"
          title="Disability Centers & Courses"
          activeCount={centersAndCoursesCount}
        >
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
        </FilterSection>

        <Divider sx={{ my: 2 }} />

        <FilterSection
          id="filter-physical"
          title="Physical & City Accessibility"
          activeCount={physicalCount}
        >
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
        </FilterSection>

        <Divider sx={{ my: 2 }} />

        <FilterSection
          id="filter-campus-services"
          title="Campus & Online Services"
          activeCount={selectedCampusServices.size}
        >
          <FormGroup>
            {IPEDS_CAMPUS_SERVICES.map(({ key, label }) => (
              <FormControlLabel
                key={key}
                control={
                  <Checkbox
                    checked={selectedCampusServices.has(key)}
                    onChange={(e) =>
                      handleCsvToggle("campus_services", key, e.target.checked)
                    }
                  />
                }
                label={label}
              />
            ))}
          </FormGroup>
        </FilterSection>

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
