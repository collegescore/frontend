/*
College type definition, can be expanded as needed to include scores, urls, etc.
*/
import { Ratings } from "./ratings";

export interface TransitAccessibility {
  city?: string;
  state?: string;
  overall_score?: number;
  accommodation?: number;
  adjacency?: number;
  availability?: number;
  affordability?: number;
  acceptability?: number;
  source?: string;
}

export interface CostOfLiving {
  median_rent?: number;
  median_home_price?: number;
  groceries_index?: number;
  utilities_index?: number;
  transportation_index?: number;
  overall_cost_of_living_index?: number;
  source?: string;
}

export interface PoliticalClimate {
  democratic_share?: number;
  republican_share?: number;
  independent_share?: number;
  lgbtq_friendly?: number;
  political_leaning?: "blue" | "purple" | "red";
  election_year?: number;
  source?: string;
}

export interface Diversity {
  white_percentage?: number;
  black_percentage?: number;
  hispanic_percentage?: number;
  asian_percentage?: number;
  american_indian_percentage?: number;
  nhpi_percentage?: number;
  two_or_more_percentage?: number;
  other_percentage?: number;
  geographic_scope?: "place" | "county" | string;
  geographic_name?: string;
  source?: string;
}

export interface DhhCommunity {
  total_population?: number;
  dhh_count?: number;
  dhh_percentage?: number;
  young_adult_population?: number;
  young_adult_dhh_count?: number;
  young_adult_dhh_percentage?: number;
  under_65_population?: number;
  under_65_dhh_count?: number;
  under_65_dhh_percentage?: number;
  geographic_scope?: "place" | "county" | string;
  geographic_name?: string;
  source?: string;
}

export interface AirQuality {
  year?: number;
  days_with_aqi?: number;
  good_days?: number;
  moderate_days?: number;
  unhealthy_for_sensitive_groups_days?: number;
  unhealthy_days?: number;
  very_unhealthy_days?: number;
  hazardous_days?: number;
  unhealthy_total_days?: number;
  median_aqi?: number;
  percentile_90_aqi?: number;
  max_aqi?: number;
  primary_pollutant?: string;
  geographic_scope?: "county" | "cbsa" | string;
  geographic_name?: string;
  source?: string;
}

export interface CityOverview {
  transit_accessibility?: TransitAccessibility;
  diversity?: Diversity;
  dhh_community?: DhhCommunity;
  air_quality?: AirQuality;
}

export interface AccessibilityInfo {
  dso_phone?: string;
  dso_email?: string;
  dso_url?: string;
  has_disability_cultural_center?: boolean;
  has_deaf_culture_center?: boolean;
  has_disability_studies_program?: boolean;
  has_asl_program?: boolean;
  has_deaf_studies_program?: boolean;
  has_braille_courses?: boolean;
  has_autism_program?: boolean;
  has_deaf_hoh_program?: boolean;
  has_intellectual_disability_program?: boolean;
  has_ld_adhd_program?: boolean;
  has_disability_coaching?: boolean;
  has_disability_tutoring?: boolean;
  has_disability_testing?: boolean;
  specialized_programs?: string[];
  disability_services?: string[];
  accommodations_provided?: string[];
  campus_accessibility_notes?: string;
  counseling_services?: string;
  health_services?: string;
  city_overview?: CityOverview;
}

/** Which accessibility details came from CeDaR, and how old they are */
export interface CedarSource {
  fields: string[]; // Keys of AccessibilityInfo
  checked_at: string; // ISO date
  url?: string; // The college's page on CeDaR
}

/** When each source was last checked. A source with no date is left out. */
export interface CollegeSources {
  scorecard?: { checked_at: string };
  census?: { checked_at: string };
  air_quality?: { checked_at: string; url?: string };
  cedar?: CedarSource;
  college?: { checked_at: string }; // The college's own latest update
  ctp?: { checked_at: string; url: string }; // Approved for federal student aid
  ihea?: {
    checked_at: string;
    url: string; // The program's own page
    program: string;
    status: "accredited" | "candidate";
  };
  thinkcollege?: {
    checked_at: string;
    url: string;
    programs: IdProgram[];
  };
  dcc?: {
    checked_at: string;
    url: string;
    name: string;
    website?: string;
    established_year?: number;
  };
  dream?: {
    checked_at: string;
    url: string;
    groups: DreamGroup[];
  };
  sds?: {
    checked_at: string;
    url: string;
    programs: SdsProgram[];
  };
  nfb_cases?: {
    checked_at: string;
    url: string;
    cases: NfbCase[];
  };
}

export interface DreamGroup {
  name: string;
  kind: "chapter" | "affiliate" | "student_group";
  url?: string;
}

export interface SdsProgram {
  name: string;
  level: "undergraduate" | "graduate" | "both" | "certificate";
  focus?: "critical" | "applied" | "mixed";
  url?: string;
}

export interface NfbCase {
  year: number;
  status: "active" | "settled" | "ocr_resolution" | "consent_decree";
  topic: string;
  summary: string;
  url: string;
}

/** A program for students with intellectual disabilities, from Think College */
export interface IdProgram {
  name: string;
  url: string; // Its page on Think College
  website: string | null; // Its own site
  housing: boolean;
  financial_aid: boolean;
  campuses: { slug: string; name: string }[]; // Where it is, if not the main campus
}

export interface UniversitySummary {
  website_url?: string;
  school_type?: string; // e.g., "4-year", "2-year"
  total_enrollment?: number;
  undergrad_enrollment?: number;
  degrees_awarded?: string[];
  school_ownership?: string; // e.g., "Public", "Private nonprofit"
  student_demographics?: {
    white_percentage?: number;
    black_percentage?: number;
    hispanic_percentage?: number;
    asian_percentage?: number;
    american_indian_percentage?: number;
    nhpi_percentage?: number;
    multiracial_percentage?: number;
    other_percentage?: number;
    first_generation_percentage?: number;
    international_students_percentage?: number;
    completion_rate?: number; // All students, within 8 years of starting
  };
}

export interface CategoryRatingAverage {
  average: number;
  count: number; // Number of reviews that rated this category
}

export interface IdentitySummary {
  disabled?: number;
  used_a11y_services?: number;
  lgbtq?: number;
  first_generation?: number;
  disability_categories?: Record<string, number>;
  age_categories?: Record<string, number>;
  race_ethnicity?: Record<string, number>;
}

export interface CollegeReference {
  slug: string;
  name: string;
  city?: string;
  state?: string;
  university_type?: string;
}

export interface College {
  id: number;
  slug: string;
  name: string;
  city: string;
  state: string; //note that this is the state abbreviation, e.g. "CA" for California
  // below are optional fields that may not be present in all contexts
  parent_slug?: string | null;
  parent_college?: CollegeReference | null;
  child_colleges?: CollegeReference[];
  inst_url?: string | null; // Its website, often without "https://"
  university_type?: string; // e.g., "Public Research University"
  brand_color?: string; // Hex color for university branding
  dcc?: boolean | null; // Top-level Disability Cultural Center flag
  // Institutional designations from College Scorecard
  hbcu?: boolean | null;
  his?: boolean | null;
  aanapii?: boolean | null;
  annhi?: boolean | null;
  nanti?: boolean | null;
  pbi?: boolean | null;
  tribal?: boolean | null;
  men_only?: boolean | null;
  women_only?: boolean | null;
  ratings?: Ratings;
  num_reviews?: number;
  scores_unlocked?: boolean;
  min_reviews_required?: number;
  min_reviews_for_identity_group?: number;
  accessibility_info?: AccessibilityInfo; // Accessibility info from CeDaR and other sources
  sources?: CollegeSources;
  cedar_url?: string | null; // The college's own page on CeDaR
  university_summary?: UniversitySummary; // Campus overview info from College Scorecard
  category_rating_averages?: Record<string, CategoryRatingAverage>; // Per-category rating averages with contributor counts
  identity_summary?: IdentitySummary | null; // College-level reviewer identity totals (min group threshold enforced server-side)
}

/** What a list of saved colleges shows */
export type SavedCollege = Pick<College, "slug" | "name" | "city" | "state">;
