// This file defines the TypeScript type for the search filters used in the college search functionality.
export type SearchFilters = {
  sort_by: string;
  state: string;
  has_detailed_info: boolean;
  school_type: string;
  school_ownership: string;
  campus_size: string;
  has_disability_cultural_center: boolean;
  has_deaf_culture_center: boolean;
  has_asl_program: boolean;
  has_disability_studies_program: boolean;
  has_deaf_studies_program: boolean;
  has_braille_courses: boolean;
  has_autism_program: boolean;
  has_deaf_hoh_program: boolean;
  has_intellectual_disability_program: boolean;
  has_ld_adhd_program: boolean;
  has_disability_coaching: boolean;
  has_disability_tutoring: boolean;
  has_disability_testing: boolean;
  accommodations: string;
  services: string;
  counseling: string;
  campus_services: string;
  terrain: string;
  min_transit: number;
  min_walkability: number;
  good_air_quality: boolean;
  has_sidewalk_map: boolean;
  min_a11y: number;
  min_safety: number;
  min_inclusivity: number;
};

export const SORT_OPTIONS = [
  { value: "a11y_high_low", label: "Accessibility Rating (High to Low)" },
  { value: "safety_high_low", label: "Safety Rating (High to Low)" },
  { value: "inclusivity_high_low", label: "Inclusivity Rating (High to Low)" },
  { value: "most_reviewed", label: "Most Reviewed" },
  {
    value: "disabled_pct_high_low",
    label: "Registered Disabled Students (% High to Low)",
  },
  {
    value: "dhh_community_high_low",
    label: "Largest Young-Adult Deaf/HoH Community",
  },
  { value: "transit_high_low", label: "Transit Accessibility (High to Low)" },
  { value: "walkability_high_low", label: "Walkability (High to Low)" },
  { value: "flattest_campus", label: "Flattest Campus Terrain" },
  { value: "air_quality_best", label: "Best Air Quality" },
  {
    value: "trans_safety_high_low",
    label: "State Trans Policy Equality (High to Low)",
  },
  { value: "grad_rate_high_low", label: "Highest 8-Year Graduation Rate" },
  { value: "first_gen_high_low", label: "Highest First-Generation Share" },
  { value: "alphabetical", label: "Name: A to Z" },
  { value: "alphabetical_desc", label: "Name: Z to A" },
  { value: "enrollment_high_low", label: "Largest Enrollment" },
  { value: "enrollment_low_high", label: "Smallest Enrollment" },
] as const;
