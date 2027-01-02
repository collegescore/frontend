import type {
  AccessibilityInfo,
  College,
  UniversitySummary,
} from "@/types/college";
import type { SearchFilters } from "@/types/search_filters";

export interface HighlightBadge {
  key: string;
  label: string;
  accessibleLabel: string;
  matched: boolean;
}

export interface QuickMetric {
  key: string;
  visual: string;
  accessible: string;
}

export interface DiversitySegment {
  key: string;
  label: string;
  accessibleLabel: string;
  color: string;
  value: number;
}

export interface DiversitySummary {
  segments: DiversitySegment[];
  notReported: number;
  visualSummary: string;
  accessibleSummary: string;
}

export interface CampusMeta {
  visualParts: string[];
  accessibleText: string;
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** Formats enrollment compactly for cards (e.g., 52400 -> "52.4k", 850 -> "850"). */
export function formatEnrollment(
  enrollment?: number | null,
): { short: string; full: string } | null {
  if (!isFiniteNumber(enrollment) || enrollment <= 0) return null;
  const rounded = Math.round(enrollment);
  const full = `${rounded.toLocaleString("en-US")} students`;
  if (rounded >= 1000) {
    const thousands = (rounded / 1000).toFixed(1).replace(/\.0$/, "");
    return { short: `${thousands}k`, full };
  }
  return { short: String(rounded), full };
}

const OWNERSHIP_SHORT: Record<string, string> = {
  Public: "Public",
  "Private nonprofit": "Private",
  "Private for-profit": "For-profit",
};

const SCHOOL_TYPE_SHORT: Record<string, string> = {
  "4-year": "4-yr",
  "2-year": "2-yr",
};

const DESIGNATIONS: {
  key: keyof Pick<
    College,
    | "hbcu"
    | "his"
    | "aanapii"
    | "pbi"
    | "tribal"
    | "annhi"
    | "nanti"
    | "women_only"
    | "men_only"
  >;
  short: string;
  full: string;
}[] = [
  {
    key: "hbcu",
    short: "HBCU",
    full: "Historically Black College or University",
  },
  { key: "his", short: "HSI", full: "Hispanic-Serving Institution" },
  { key: "tribal", short: "Tribal", full: "Tribal College or University" },
  {
    key: "aanapii",
    short: "AANAPII",
    full: "Asian American and Native American Pacific Islander-Serving Institution",
  },
  { key: "pbi", short: "PBI", full: "Predominantly Black Institution" },
  {
    key: "annhi",
    short: "ANNHI",
    full: "Alaska Native and Native Hawaiian-Serving Institution",
  },
  {
    key: "nanti",
    short: "NANTI",
    full: "Native American-Serving Nontribal Institution",
  },
  { key: "women_only", short: "Women's", full: "Women's college" },
  { key: "men_only", short: "Men's", full: "Men's college" },
];

/** Builds the single-line campus summary shown below the college name. */
export function getCampusMeta(college: College): CampusMeta {
  const visualParts: string[] = [];
  const accessibleParts: string[] = [];

  const location = [college.city, college.state].filter(Boolean).join(", ");
  if (location) {
    visualParts.push(location);
    accessibleParts.push(location);
  }

  const summary = college.university_summary;
  const ownership = summary?.school_ownership?.trim();
  const schoolType = summary?.school_type?.trim();

  if (ownership) {
    visualParts.push(OWNERSHIP_SHORT[ownership] ?? ownership);
    accessibleParts.push(ownership);
  }
  if (schoolType) {
    visualParts.push(SCHOOL_TYPE_SHORT[schoolType] ?? schoolType);
    accessibleParts.push(schoolType);
  }

  if (!ownership && !schoolType && college.university_type?.trim()) {
    const type = college.university_type.trim();
    visualParts.push(type);
    accessibleParts.push(type);
  }

  const enrollment = formatEnrollment(
    summary?.total_enrollment ?? summary?.undergrad_enrollment,
  );
  if (enrollment) {
    visualParts.push(enrollment.short);
    accessibleParts.push(enrollment.full);
  }

  for (const d of DESIGNATIONS) {
    if (college[d.key] === true) {
      visualParts.push(d.short);
      accessibleParts.push(d.full);
    }
  }

  return {
    visualParts,
    accessibleText: accessibleParts.join(", "),
  };
}

type InfoFlagKey = keyof Pick<
  AccessibilityInfo,
  | "has_disability_cultural_center"
  | "has_deaf_culture_center"
  | "has_autism_program"
  | "has_intellectual_disability_program"
  | "has_ld_adhd_program"
  | "has_deaf_hoh_program"
  | "has_asl_program"
  | "has_disability_studies_program"
  | "has_deaf_studies_program"
  | "has_braille_courses"
  | "has_disability_coaching"
  | "has_disability_tutoring"
  | "has_disability_testing"
>;

export const ACCESSIBILITY_FLAGS: {
  key: InfoFlagKey;
  label: string;
  accessibleLabel: string;
}[] = [
  {
    key: "has_disability_cultural_center",
    label: "Disability Cultural Ctr",
    accessibleLabel: "Disability Cultural Center",
  },
  {
    key: "has_deaf_culture_center",
    label: "Deaf Culture Ctr",
    accessibleLabel: "Deaf Culture Center",
  },
  {
    key: "has_autism_program",
    label: "Autism Program",
    accessibleLabel: "Autism program",
  },
  {
    key: "has_intellectual_disability_program",
    label: "ID Program",
    accessibleLabel: "Intellectual disability program",
  },
  {
    key: "has_ld_adhd_program",
    label: "LD/ADHD Program",
    accessibleLabel: "Learning disability and ADHD program",
  },
  {
    key: "has_deaf_hoh_program",
    label: "Deaf/HoH Program",
    accessibleLabel: "Deaf and Hard of Hearing program",
  },
  {
    key: "has_asl_program",
    label: "ASL Program",
    accessibleLabel: "American Sign Language program",
  },
  {
    key: "has_disability_studies_program",
    label: "Disability Studies",
    accessibleLabel: "Disability Studies program",
  },
  {
    key: "has_deaf_studies_program",
    label: "Deaf Studies",
    accessibleLabel: "Deaf Studies program",
  },
  {
    key: "has_braille_courses",
    label: "Braille",
    accessibleLabel: "Braille courses",
  },
  {
    key: "has_disability_coaching",
    label: "Coaching",
    accessibleLabel: "Disability coaching services",
  },
  {
    key: "has_disability_tutoring",
    label: "Tutoring",
    accessibleLabel: "Disability-specific tutoring",
  },
  {
    key: "has_disability_testing",
    label: "Testing",
    accessibleLabel: "Diagnostic testing",
  },
];

/**
 * Picks up to `maxVisible` accessibility badges for a card, prioritizing any
 * flags that match the user's active search filters or saved choices.
 */
export function getAccessibilityHighlights(
  college: College,
  activeFilters?: Partial<SearchFilters>,
  maxVisible = 3,
): {
  visible: HighlightBadge[];
  overflowCount: number;
  allAccessibleLabels: string[];
} {
  const info = college.accessibility_info;
  const matched: HighlightBadge[] = [];
  const other: HighlightBadge[] = [];

  for (const flag of ACCESSIBILITY_FLAGS) {
    const isPresent =
      flag.key === "has_disability_cultural_center"
        ? Boolean(info?.[flag.key] || college.dcc)
        : Boolean(info?.[flag.key]);

    if (!isPresent) continue;

    const isFilterMatch = Boolean(activeFilters?.[flag.key]);
    const badge: HighlightBadge = {
      key: flag.key,
      label: flag.label,
      accessibleLabel: flag.accessibleLabel,
      matched: isFilterMatch,
    };

    if (isFilterMatch) matched.push(badge);
    else other.push(badge);
  }

  const all = [...matched, ...other];

  if (all.length === 0 && info) {
    const hasDso = Boolean(
      info.dso_url?.trim() || info.dso_phone?.trim() || info.dso_email?.trim(),
    );
    if (hasDso) {
      const dsoBadge: HighlightBadge = {
        key: "dso_listed",
        label: "DSO Contact Listed",
        accessibleLabel: "Disability Services Office contact listed",
        matched: false,
      };
      return {
        visible: [dsoBadge],
        overflowCount: 0,
        allAccessibleLabels: [dsoBadge.accessibleLabel],
      };
    }
  }

  // Everything that someone asked for is shown, even if there is a lot
  const visible = all.slice(0, Math.max(maxVisible, matched.length));
  return {
    visible,
    overflowCount: all.length - visible.length,
    allAccessibleLabels: all.map((b) => b.accessibleLabel),
  };
}

/** Extracts up to 3 compact numeric metrics (transit, 1st-gen, graduation). */
export function getQuickMetrics(college: College): QuickMetric[] {
  const metrics: QuickMetric[] = [];

  const transitScore =
    college.accessibility_info?.city_overview?.transit_accessibility
      ?.overall_score;
  if (isFiniteNumber(transitScore)) {
    const rounded = Math.round(transitScore);
    metrics.push({
      key: "transit",
      visual: `Transit ${rounded}/100`,
      accessible: `City transit accessibility ${rounded} out of 100`,
    });
  }

  const demo = college.university_summary?.student_demographics;
  if (isFiniteNumber(demo?.first_generation_percentage)) {
    const pct = Math.round(demo.first_generation_percentage);
    metrics.push({
      key: "first_gen",
      visual: `${pct}% 1st-gen`,
      accessible: `${pct} percent first-generation students`,
    });
  }

  if (isFiniteNumber(demo?.completion_rate)) {
    const pct = Math.round(demo.completion_rate);
    metrics.push({
      key: "grad",
      // The Scorecard counts all students, 8 years after they start
      visual: `${pct}% grad in 8 yrs`,
      accessible: `${pct} percent of students graduate within 8 years`,
    });
  }

  return metrics;
}

type Demographics = NonNullable<UniversitySummary["student_demographics"]>;

// Shared palette with UniversitySummarySection so colors stay consistent across pages.
const ETHNICITY_GROUPS: {
  key: keyof Demographics;
  label: string;
  accessibleLabel: string;
  color: string;
}[] = [
  {
    key: "white_percentage",
    label: "White",
    accessibleLabel: "White",
    color: "#257de0",
  },
  {
    key: "asian_percentage",
    label: "Asian",
    accessibleLabel: "Asian",
    color: "#f47230",
  },
  {
    key: "hispanic_percentage",
    label: "Hispanic",
    accessibleLabel: "Hispanic or Latino",
    color: "#00b894",
  },
  {
    key: "multiracial_percentage",
    label: "Multiracial",
    accessibleLabel: "Multiracial",
    color: "#f2a600",
  },
  {
    key: "black_percentage",
    label: "Black",
    accessibleLabel: "Black or African American",
    color: "#ee7fac",
  },
  {
    key: "other_percentage",
    label: "Other",
    accessibleLabel: "Other",
    color: "#6a4ce2",
  },
  {
    key: "american_indian_percentage",
    label: "Native",
    accessibleLabel: "American Indian",
    color: "#ec4647",
  },
  {
    key: "nhpi_percentage",
    label: "NHPI",
    accessibleLabel: "Native Hawaiian or Pacific Islander",
    color: "#00acc1",
  },
  {
    key: "international_students_percentage",
    label: "Intl",
    accessibleLabel: "International",
    color: "#5c6bc0",
  },
];

/** Builds a compact stacked-bar + text summary of campus race/ethnicity demographics. */
export function getDiversitySummary(college: College): DiversitySummary | null {
  const demo = college.university_summary?.student_demographics;
  if (!demo) return null;

  const raw = ETHNICITY_GROUPS.map((g) => ({
    ...g,
    value: demo[g.key],
  })).filter(
    (g): g is typeof g & { value: number } =>
      isFiniteNumber(g.value) && g.value > 0,
  );

  if (raw.length === 0) return null;

  // Handle fraction encoding (0..1) if ever present
  const scale = raw.every((g) => g.value <= 1) ? 100 : 1;
  const segments: DiversitySegment[] = raw
    .map((g) => ({
      key: g.key,
      label: g.label,
      accessibleLabel: g.accessibleLabel,
      color: g.color,
      value: g.value * scale,
    }))
    .sort((a, b) => b.value - a.value);

  const reported = segments.reduce((sum, s) => sum + s.value, 0);
  const notReported = Math.max(0, 100 - reported);

  const topVisual = segments
    .slice(0, 2)
    .map((s) => `${Math.round(s.value)}% ${s.label}`)
    .join(" · ");
  const topAccessible = segments
    .slice(0, 3)
    .map((s) => `${Math.round(s.value)} percent ${s.accessibleLabel}`)
    .join(", ");

  return {
    segments,
    notReported,
    visualSummary: topVisual,
    accessibleSummary: `Student demographics: ${topAccessible}`,
  };
}
