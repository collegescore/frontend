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
  min_a11y: number;
  min_safety: number;
  min_inclusivity: number;
};
