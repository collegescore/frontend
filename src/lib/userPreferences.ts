"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export type CollegeSectionKey =
  | "accessibility_support"
  | "disability_community"
  | "id_programs"
  | "web_accessibility"
  | "legal_cases"
  | "reviews"
  | "city_transit"
  | "city_mobility"
  | "city_dhh"
  | "city_air_quality"
  | "city_diversity"
  | "trans_safety"
  | "campus_info"
  | "affiliated_campuses";

export type CardDetailKey = "transit" | "first_gen" | "grad" | "ethnicity";

export type LookingForKey =
  | "has_disability_cultural_center"
  | "has_deaf_culture_center"
  | "has_asl_program"
  | "has_disability_studies_program"
  | "has_deaf_studies_program"
  | "has_braille_courses"
  | "has_autism_program"
  | "has_deaf_hoh_program"
  | "has_intellectual_disability_program"
  | "has_ld_adhd_program"
  | "has_disability_coaching"
  | "has_disability_tutoring"
  | "has_disability_testing";

export interface UserPreferences {
  hiddenSections: CollegeSectionKey[];
  hiddenCardDetails: CardDetailKey[];
  lookingFor: LookingForKey[];
  defaultSortBy: string;
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  hiddenSections: [],
  hiddenCardDetails: [],
  lookingFor: [],
  defaultSortBy: "a11y_high_low",
};

export const CARD_DETAIL_OPTIONS: { key: CardDetailKey; label: string }[] = [
  { key: "transit", label: "City transit accessibility" },
  { key: "first_gen", label: "First-generation students" },
  { key: "grad", label: "Graduation rate (8-year)" },
  { key: "ethnicity", label: "Race and ethnicity of students" },
];

export const LOOKING_FOR_OPTIONS: { key: LookingForKey; label: string }[] = [
  { key: "has_autism_program", label: "Autism programs / courses" },
  { key: "has_deaf_hoh_program", label: "Deaf / Hard of Hearing programs" },
  {
    key: "has_intellectual_disability_program",
    label: "Intellectual disability programs",
  },
  { key: "has_ld_adhd_program", label: "Learning disability / ADHD programs" },
  { key: "has_disability_coaching", label: "Disability coaching services" },
  { key: "has_disability_tutoring", label: "Disability-specific tutoring" },
  {
    key: "has_disability_testing",
    label: "Diagnostic / documentation testing",
  },
  {
    key: "has_disability_cultural_center",
    label: "Disability Cultural Center",
  },
  { key: "has_deaf_culture_center", label: "Deaf Culture Center" },
  { key: "has_asl_program", label: "American Sign Language (ASL) program" },
  {
    key: "has_disability_studies_program",
    label: "Disability Studies program",
  },
  { key: "has_deaf_studies_program", label: "Deaf Studies courses / program" },
  { key: "has_braille_courses", label: "Braille courses" },
];

export interface SectionPreferenceOption {
  key: CollegeSectionKey;
  label: string;
  description: string;
  group: "disability" | "city" | "general";
}

export const SECTION_PREFERENCE_OPTIONS: SectionPreferenceOption[] = [
  {
    key: "accessibility_support",
    label: "Accessibility & Support",
    description:
      "Disability Services Office contact, accommodations, and support services.",
    group: "disability",
  },
  {
    key: "disability_community",
    label: "Disability Community & Studies",
    description:
      "Disability Cultural Centers, disabled student organizations (DREAM), and Disability Studies programs.",
    group: "disability",
  },
  {
    key: "id_programs",
    label: "Intellectual Disability Programs",
    description:
      "Think College, IHEAC accreditation, and federal aid (CTP) listings.",
    group: "disability",
  },
  {
    key: "web_accessibility",
    label: "University Website Accessibility",
    description: "Automated WCAG 2.1/2.2 AA scan snapshots of campus pages.",
    group: "disability",
  },
  {
    key: "legal_cases",
    label: "Accessibility Legal Cases & Settlements",
    description:
      "Public higher-education accessibility legal records from the NFB.",
    group: "disability",
  },
  {
    key: "reviews",
    label: "Student Reviews & Community Summary",
    description: "Individual student reviews and anonymous reviewer totals.",
    group: "disability",
  },
  {
    key: "city_transit",
    label: "City Transit Accessibility",
    description:
      "Public transit accessibility ratings for the surrounding city.",
    group: "city",
  },
  {
    key: "city_mobility",
    label: "Terrain, Walkability & Sidewalk Maps",
    description:
      "Campus hilliness, Walk Score, and AccessMap / Project Sidewalk links.",
    group: "city",
  },
  {
    key: "city_dhh",
    label: "Local Deaf & Hard of Hearing Community",
    description:
      "Census estimates of Deaf and hard-of-hearing residents nearby.",
    group: "city",
  },
  {
    key: "city_air_quality",
    label: "Air Quality (EPA AQI)",
    description: "Annual county/metro air quality index and unhealthy days.",
    group: "city",
  },
  {
    key: "city_diversity",
    label: "City Demographics",
    description:
      "Census race and ethnicity demographics for the surrounding city.",
    group: "city",
  },
  {
    key: "trans_safety",
    label: "State Transgender Safety & Policy Context",
    description:
      "State-level policy equality and legislative risk assessments.",
    group: "city",
  },
  {
    key: "campus_info",
    label: "General Campus Information",
    description:
      "Enrollment, school type, ownership, student demographics, and degrees.",
    group: "general",
  },
  {
    key: "affiliated_campuses",
    label: "Campuses & Affiliated Schools",
    description: "Links to branch campuses and affiliated department listings.",
    group: "general",
  },
];

const STORAGE_KEY = "collegeally_user_preferences";
const PREFS_EVENT = "collegeally:preferences-changed";
const VALID_SECTION_KEYS = new Set<string>(
  SECTION_PREFERENCE_OPTIONS.map((o) => o.key),
);
const VALID_CARD_DETAIL_KEYS = new Set<string>(
  CARD_DETAIL_OPTIONS.map((o) => o.key),
);
const VALID_LOOKING_FOR_KEYS = new Set<string>(
  LOOKING_FOR_OPTIONS.map((o) => o.key),
);

function normalizePreferences(raw: unknown): UserPreferences {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_USER_PREFERENCES;
  }
  const obj = raw as Record<string, unknown>;
  const hiddenSections = Array.isArray(obj.hiddenSections)
    ? Array.from(
        new Set(
          obj.hiddenSections.filter(
            (k): k is CollegeSectionKey =>
              typeof k === "string" && VALID_SECTION_KEYS.has(k),
          ),
        ),
      )
    : [];
  const hiddenCardDetails = Array.isArray(obj.hiddenCardDetails)
    ? Array.from(
        new Set(
          obj.hiddenCardDetails.filter(
            (k): k is CardDetailKey =>
              typeof k === "string" && VALID_CARD_DETAIL_KEYS.has(k),
          ),
        ),
      )
    : [];
  const lookingFor = Array.isArray(obj.lookingFor)
    ? Array.from(
        new Set(
          obj.lookingFor.filter(
            (k): k is LookingForKey =>
              typeof k === "string" && VALID_LOOKING_FOR_KEYS.has(k),
          ),
        ),
      )
    : [];
  const defaultSortBy =
    typeof obj.defaultSortBy === "string" && obj.defaultSortBy.trim()
      ? obj.defaultSortBy
      : DEFAULT_USER_PREFERENCES.defaultSortBy;
  return { hiddenSections, hiddenCardDetails, lookingFor, defaultSortBy };
}

export function readStoredPreferences(): UserPreferences {
  if (typeof window === "undefined") return DEFAULT_USER_PREFERENCES;
  try {
    const raw = window.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PREFERENCES;
    return normalizePreferences(JSON.parse(raw));
  } catch {
    return DEFAULT_USER_PREFERENCES;
  }
}

function writeStoredPreferences(prefs: UserPreferences) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new CustomEvent(PREFS_EVENT, { detail: prefs }));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Loads and persists user display preferences (hidden college sections,
 * default search sort order) in localStorage and, when signed in, in Supabase
 * user_metadata so settings follow the account across devices.
 */
export function useUserPreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>(
    DEFAULT_USER_PREFERENCES,
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    setPreferences(readStoredPreferences());

    const applyFromSession = (
      session: { user?: { user_metadata?: Record<string, unknown> } } | null,
    ) => {
      const remote = session?.user?.user_metadata?.display_preferences;
      if (remote && typeof remote === "object") {
        const normalized = normalizePreferences(remote);
        setPreferences(normalized);
        writeStoredPreferences(normalized);
      }
    };

    supabase.auth
      .getSession?.()
      ?.then(({ data }) => applyFromSession(data?.session ?? null))
      .catch(() => {});

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applyFromSession(session);
    });

    const onLocalChange = (event: Event) => {
      const custom = event as CustomEvent<UserPreferences>;
      if (custom.detail) {
        setPreferences(normalizePreferences(custom.detail));
      } else {
        setPreferences(readStoredPreferences());
      }
    };
    window.addEventListener(PREFS_EVENT, onLocalChange);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener(PREFS_EVENT, onLocalChange);
    };
  }, []);

  const persist = useCallback(async (next: UserPreferences) => {
    setPreferences(next);
    writeStoredPreferences(next);
    setSaveError("");

    try {
      const sessionRes = await supabase.auth.getSession?.();
      if (!sessionRes?.data?.session) return;
      setSaving(true);
      const { error } = await supabase.auth.updateUser({
        data: { display_preferences: next },
      });
      if (error) {
        setSaveError(
          "Saved on this device, but could not sync to your account right now.",
        );
      }
    } catch {
      setSaveError(
        "Saved on this device, but could not sync to your account right now.",
      );
    } finally {
      setSaving(false);
    }
  }, []);

  const isHidden = useCallback(
    (key: CollegeSectionKey) => preferences.hiddenSections.includes(key),
    [preferences.hiddenSections],
  );

  const toggleSection = useCallback(
    (key: CollegeSectionKey) => {
      const exists = preferences.hiddenSections.includes(key);
      const hiddenSections = exists
        ? preferences.hiddenSections.filter((k) => k !== key)
        : [...preferences.hiddenSections, key];
      return persist({ ...preferences, hiddenSections });
    },
    [preferences, persist],
  );

  const toggleCardDetail = useCallback(
    (key: CardDetailKey) => {
      const exists = preferences.hiddenCardDetails.includes(key);
      const hiddenCardDetails = exists
        ? preferences.hiddenCardDetails.filter((k) => k !== key)
        : [...preferences.hiddenCardDetails, key];
      return persist({ ...preferences, hiddenCardDetails });
    },
    [preferences, persist],
  );

  const toggleLookingFor = useCallback(
    (key: LookingForKey) => {
      const exists = preferences.lookingFor.includes(key);
      const lookingFor = exists
        ? preferences.lookingFor.filter((k) => k !== key)
        : [...preferences.lookingFor, key];
      return persist({ ...preferences, lookingFor });
    },
    [preferences, persist],
  );

  const setDefaultSortBy = useCallback(
    (defaultSortBy: string) => persist({ ...preferences, defaultSortBy }),
    [preferences, persist],
  );

  const resetPreferences = useCallback(
    () => persist(DEFAULT_USER_PREFERENCES),
    [persist],
  );

  return {
    preferences,
    isHidden,
    toggleSection,
    toggleCardDetail,
    toggleLookingFor,
    setDefaultSortBy,
    resetPreferences,
    saving,
    saveError,
  };
}
