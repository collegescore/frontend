import type { AccessibilityInfo } from "@/types/college";

/** What a college can edit. Sent in full, so an empty one is cleared on the site. */
export type CollegeDetails = Omit<AccessibilityInfo, "city_overview">;

interface Detail {
  key: keyof CollegeDetails;
  label: string;
  type: "tel" | "email" | "url" | "yes" | "lines" | "text";
  help?: string;
}

export const DETAILS: Detail[] = [
  { key: "dso_phone", label: "Disability office phone", type: "tel" },
  { key: "dso_email", label: "Disability office email", type: "email" },
  {
    key: "dso_url",
    label: "Disability office website",
    type: "url",
    help: "Starts with https://",
  },
  {
    key: "has_disability_cultural_center",
    label: "Disability cultural center",
    type: "yes",
  },
  {
    key: "has_deaf_culture_center",
    label: "Deaf culture center",
    type: "yes",
  },
  {
    key: "has_disability_studies_program",
    label: "Disability studies program",
    type: "yes",
  },
  {
    key: "has_asl_program",
    label: "American Sign Language (ASL) program",
    type: "yes",
  },
  {
    key: "accommodations_provided",
    label: "Accommodations you provide",
    type: "lines",
    help: "Put each one on its own line. Up to 60.",
  },
  {
    key: "campus_accessibility_notes",
    label: "Campus accessibility",
    type: "text",
  },
  { key: "counseling_services", label: "Counseling services", type: "text" },
  { key: "health_services", label: "Health services", type: "text" },
];
