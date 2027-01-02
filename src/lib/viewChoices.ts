import { useSyncExternalStore } from "react";

const KEY = "viewChoices";

/** What this person wants to see. Only their browser knows. */
export interface ViewChoices {
  /** Programs and services, by the name of their search filter */
  lookingFor: string[];
  /** Details left out of the cards in search results */
  hiddenDetails: string[];
  /** Sections left out of college pages, by name */
  hiddenSections: string[];
}

/** The sections of a college page, for Settings. Each page has the ones it can. */
export const COLLEGE_SECTIONS = {
  campus: "Campus Information",
  accessibility: "Accessibility & Support",
  idPrograms: "Programs for Students with Intellectual Disabilities",
  community: "Disability Community & Studies",
  legal: "Accessibility Legal Cases & Settlements",
  website: "Automated Website Accessibility Check",
  transSafety: "State Transgender Safety & Policy",
  city: "City Overview",
  reviewers: "Reviewer Community Summary",
  reviews: "Reviews",
};

export const CARD_DETAILS = [
  { key: "transit", label: "City transit accessibility" },
  { key: "first_gen", label: "First-generation students" },
  { key: "grad", label: "Graduation rate" },
  { key: "ethnicity", label: "Race and ethnicity of students" },
];

const NONE: ViewChoices = {
  lookingFor: [],
  hiddenDetails: [],
  hiddenSections: [],
};

const parse = (text: string | null): ViewChoices => {
  try {
    const saved = JSON.parse(text ?? "null");
    const names = (key: keyof ViewChoices): string[] =>
      Array.isArray(saved?.[key])
        ? saved[key].filter((name: unknown) => typeof name === "string")
        : [];
    return {
      lookingFor: names("lookingFor"),
      hiddenDetails: names("hiddenDetails"),
      hiddenSections: names("hiddenSections"),
    };
  } catch {
    return NONE;
  }
};

const listeners = new Set<() => void>();
let savedText: string | null = null;
let choices = NONE;

const getChoices = () => {
  try {
    const text = localStorage.getItem(KEY);
    if (text !== savedText) {
      savedText = text;
      choices = parse(text);
    }
  } catch {
    // Some browsers block storage. Choices then last until the page is closed
  }
  return choices;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener); // Changes in other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

export const useViewChoices = () =>
  useSyncExternalStore(subscribe, getChoices, () => NONE);

export const saveViewChoices = (changes: Partial<ViewChoices>) => {
  choices = { ...getChoices(), ...changes };
  const isEmpty = Object.values(choices).every((names) => names.length === 0);
  try {
    if (isEmpty) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(choices));
    savedText = localStorage.getItem(KEY);
  } catch {
    // See getChoices
  }
  listeners.forEach((listener) => listener());
};

/** The list with a name added or taken out */
export const withName = (names: string[], name: string, isIn: boolean) => [
  ...names.filter((other) => other !== name),
  ...(isIn ? [name] : []),
];
