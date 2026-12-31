import { Question } from "@/types/review_qa";

/**
 * Merged 4-step review form questions:
 * Step 1: University and Role
 * Step 2: Overall Ratings, Written Experience, and Topics
 * Step 3: Category Ratings (all optional)
 * Step 4: Reviewer Context (all optional, with conditional free-text follow-ups)
 */
export const reviewQuestions: Question[] = [
  // ====== STEP 1: University and Role ======
  {
    id: "college_slug",
    category: "Step 1",
    type: "school-select",
    question: "Which university are you reviewing?",
    required: true,
  },
  {
    id: "relationship_to_university",
    category: "Step 1",
    type: "select",
    question: "What is your relationship to this university?",
    options: [
      "Current student",
      "Former student / Alumni",
      "Faculty",
      "Staff",
      "Other",
    ],
    required: true,
  },
  {
    id: "attendance_years",
    category: "Step 1",
    type: "date-range",
    question: "What years did you attend or work at this university?",
    required: false,
  },

  // ====== STEP 2: Overall Rating, Experience, Topics ======
  {
    id: "accessibility_rating",
    category: "Step 2",
    type: "star-rating",
    question:
      "How would you rate the overall accessibility of this university? Rate from 1 star (low) to 5 stars (high).",
    required: true,
  },
  {
    id: "safety_rating",
    category: "Step 2",
    type: "star-rating",
    question:
      "How safe do you feel on this campus? Rate from 1 star (low) to 5 stars (high).",
    required: true,
  },
  {
    id: "inclusivity_rating",
    category: "Step 2",
    type: "star-rating",
    question:
      "How inclusive do you feel this university is? Rate from 1 star (low) to 5 stars (high).",
    required: true,
  },
  {
    id: "experience_text",
    category: "Step 2",
    type: "text",
    question:
      "What would you want another student to know about your experience at this university?",
    subtext:
      "Consider mentioning what worked well, what barriers you encountered, and what you wish had been different.",
    multiline: true,
    placeholder: "Share your experience here...",
    required: false,
  },
  {
    id: "topics",
    category: "Step 2",
    type: "multi-select",
    question: "What does your review discuss?",
    subtext: "Select all topics that apply to your review",
    options: [
      "Disability services",
      "Physical accessibility",
      "Housing",
      "Transportation",
      "LGBTQ+ inclusion",
      "Safety",
      "Academic accommodations",
      "Campus culture",
    ],
    required: false,
  },

  // ====== STEP 3: Category Ratings (All Optional) ======
  {
    id: "disability_services_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Disability Services from 1 star (low) to 5 stars (high)",
    subtext:
      "Support and accommodations provided for students with disabilities.",
  },
  {
    id: "academic_accommodations_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question:
      "Rate Academic Accommodations from 1 star (low) to 5 stars (high)",
    subtext: "Accommodations for class attendance, testing, and coursework.",
  },
  {
    id: "physical_accessibility_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Physical Accessibility from 1 star (low) to 5 stars (high)",
    subtext: "Accessible buildings, ramps, elevators, and campus layout.",
  },
  {
    id: "accessible_housing_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Accessible Housing from 1 star (low) to 5 stars (high)",
    subtext: "Housing options for students with accessibility needs.",
  },
  {
    id: "transportation_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Transportation from 1 star (low) to 5 stars (high)",
    subtext: "Campus shuttle, parking, or public transit accessibility.",
  },
  {
    id: "digital_accessibility_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Digital Accessibility from 1 star (low) to 5 stars (high)",
    subtext:
      "Accessibility of websites, learning platforms, and course materials.",
  },
  {
    id: "lgbtq_inclusion_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate LGBTQ+ Inclusion from 1 star (low) to 5 stars (high)",
    subtext: "Support and inclusivity for LGBTQ+ students.",
  },
  {
    id: "racial_cultural_inclusion_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question:
      "Rate Racial and Cultural Inclusion from 1 star (low) to 5 stars (high)",
    subtext: "Inclusivity for students of color and from different cultures.",
  },
  {
    id: "religious_tolerance_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Religious Tolerance from 1 star (low) to 5 stars (high)",
    subtext: "Support for students of different faith backgrounds.",
  },
  {
    id: "campus_diversity_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Campus Diversity from 1 star (low) to 5 stars (high)",
    subtext: "Overall diversity of student body and campus community.",
  },
  {
    id: "peer_support_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Peer Support from 1 star (low) to 5 stars (high)",
    subtext: "Support from other students and community on campus.",
  },
  {
    id: "liberal_climate_rating",
    category: "Step 3",
    type: "star-rating-optional",
    question: "Rate Liberal Climate from 1 star (low) to 5 stars (high)",
    subtext: "Openness to diverse perspectives and free expression.",
  },

  // ====== STEP 4: Reviewer Context (All Optional) ======
  {
    id: "age_category",
    category: "Step 4",
    type: "select",
    question: "Age (optional)",
    options: ["18-25", "26-35", "36-50", "50+"],
  },
  {
    id: "race_ethnicity",
    category: "Step 4",
    type: "select",
    question: "Race/Ethnicity (optional)",
    options: [
      "White",
      "Black / African American",
      "Hispanic / Latino",
      "Asian",
      "Native American / Alaska Native",
      "Native Hawaiian / Pacific Islander",
      "Middle Eastern / North African",
      "Mixed race / Multiracial",
      "Other",
    ],
  },
  {
    id: "race_ethnicity_text",
    category: "Step 4",
    type: "text",
    question:
      "If you would like to self-describe your race or ethnicity, feel free to share here (optional)",
    placeholder: "Enter additional details...",
  },
  {
    id: "first_generation_student",
    category: "Step 4",
    type: "yes-no",
    question: "Are you a first-generation college student? (optional)",
    allowPreferNotToSay: true,
  },
  {
    id: "use_a11y_services",
    category: "Step 4",
    type: "yes-no",
    question:
      "Have you used accessibility services at this institution? (optional)",
    subtext:
      "Accessibility services may include assistive technology, extended test time, note-taking assistance, accessible housing, etc.",
    allowPreferNotToSay: true,
  },
  {
    id: "is_disabled",
    category: "Step 4",
    type: "yes-no",
    question: "Do you identify as a person with a disability? (optional)",
    allowPreferNotToSay: true,
  },
  {
    id: "disability_identity",
    category: "Step 4",
    type: "text",
    question:
      "If you'd like to share more about your disability identity or accessibility needs, feel free to describe here (optional)",
    placeholder: "e.g., Deaf, blind, mobility disability, ADHD, etc.",
    conditionalOnAny: ["is_disabled", "use_a11y_services"],
  },
  {
    id: "is_lgbtq",
    category: "Step 4",
    type: "yes-no",
    question: "Do you identify as LGBTQ+? (optional)",
    allowPreferNotToSay: true,
  },
  {
    id: "lgbtq_identity",
    category: "Step 4",
    type: "text",
    question:
      "If you'd like to share more about your LGBTQ+ identity, feel free to describe here (optional)",
    placeholder: "e.g., She/her, bisexual; He/him, gay; etc.",
    conditionalOnAny: ["is_lgbtq"],
  },
];
