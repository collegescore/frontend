/* Review entry type definition for the 4-step review form structure */
import { Ratings } from "./ratings";

export interface ReviewerContext {
  age_category?: string | null;
  race_ethnicity?: string | null;
  race_ethnicity_text?: string | null;
  first_generation_student?: string | null;
  use_a11y_services?: string | null;
  is_disabled?: string | null;
  disability_categories?: string[] | null;
  disability_identity?: string | null;
  is_lgbtq?: string | null;
  lgbtq_identity?: string | null;
}

export interface ReviewEntry {
  id: string;
  review_date: string;
  // Step 1: University and Role
  relationship_to_university?: string;
  attendance_start_year?: number | null;
  attendance_end_year?: number | null;
  attendance_recency?: string | null;
  // Step 2: Overall Ratings, Written Experience, Topics
  ratings: Ratings;
  experience_text?: string;
  topics?: string[];
  // Legacy written fields (for displaying older reviews)
  share_accommodations_text?: string;
  share_positive_text?: string;
  share_challenges_text?: string;
  share_groups_text?: string;
  // Step 3: Category Ratings
  category_ratings?: Record<string, number>;
  // Step 4: Optional Reviewer Context (only populated when EXPOSE_REVIEW_IDENTITIES is enabled)
  reviewer_context?: ReviewerContext | null;
  // Legacy identity tags (for displaying older reviews when reviewer_context is absent)
  identities?: string[];
}

export type ReviewVisibility = "public" | "aggregates_only" | "withdrawn";
export type IdentityVisibility = "public" | "aggregates_only" | "private";

export interface MyReviewItem {
  id: string;
  college_slug: string;
  college_name?: string | null;
  review_date: string;
  visibility: ReviewVisibility;
  share_identities: boolean;
  disability_visibility: IdentityVisibility;
  other_identities_visibility: IdentityVisibility;
  disability_categories?: string[] | null;
  rejected: boolean;
  reviewed_by_mod: boolean;
  show_experience: boolean;
  relationship_to_university?: string | null;
  experience_text?: string | null;
  topics?: string[] | null;
  ratings: Ratings;
}
