import { Suspense } from "react";
import { act, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import type { College } from "@/types/college";
import CollegeSlugPage from "./page";

const mockGetCollege = vi.fn();
const mockGetCollegeReviews = vi.fn();
const mockGetSession = vi.fn();

vi.mock("@/lib/api", () => ({
  getCollege: (...args: unknown[]) => mockGetCollege(...args),
  getCollegeReviews: (...args: unknown[]) => mockGetCollegeReviews(...args),
}));

vi.mock("@/lib/supabaseClient", () => ({
  supabase: {
    auth: {
      getSession: () => mockGetSession(),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
    },
  },
}));

vi.mock("@/config/flag", () => ({
  FEATURE_FLAGS: {
    isSearchEnabled: true,
    isCollegePageBackendEnabled: true,
    isReviewSortEnabled: true,
    isCedarLinked: true,
  },
}));

const sampleCollege: College = {
  id: 1,
  slug: "example-u",
  name: "Example University",
  city: "Seattle",
  state: "WA",
  inst_url: "https://example.edu",
  his: true,
  aanapii: true,
  num_reviews: 2,
  scores_unlocked: false,
  min_reviews_required: 10,
  university_summary: {
    website_url: "https://example.edu",
    total_enrollment: 12000,
    school_type: "4-year",
    school_ownership: "Public",
    degrees_awarded: ["Bachelor's", "Master's"],
  },
  accessibility_info: {
    dso_phone: "555-0100",
    dso_url: "https://example.edu/dso",
    has_disability_cultural_center: true,
    has_disability_studies_program: true,
    has_autism_program: true,
    specialized_programs: ["Executive Functioning Coaching"],
    disability_services: [
      "Captioning & CART",
      "Executive Functioning Coaching",
    ],
    counseling_services: "Long-term counseling; Support groups",
    ipeds_ic: {
      year: 2023,
      disabled_undergrad_indicator: "more_than_3",
      disabled_undergrad_pct: 11.4,
      disabled_undergrad_label: "11.4%",
      offers_on_campus_housing: true,
      offers_distance_courses: true,
      offers_academic_counseling: true,
    },
    city_overview: {
      transit_accessibility: { overall_score: 78 },
      diversity: { white_percentage: 50, asian_percentage: 25 },
      terrain: { hilliness_label: "Mostly flat", avg_grade_percent: 1.2 },
      walkability: { walk_score: 82, alltransit_score: 8.6 },
    },
  },
  sources: {
    cedar: {
      checked_at: "2026-12-01T12:00:00+00:00",
      url: "https://www.cedardatabase.org/institution/example-u",
      fields: [
        "dso_phone",
        "dso_url",
        "disability_services",
        "counseling_services",
      ],
    },
    dcc: {
      checked_at: "2027-01-01T12:00:00+00:00",
      url: "https://dcc.uic.edu/",
      name: "Example Disability Cultural Center",
    },
    sds: {
      checked_at: "2027-01-01T12:00:00+00:00",
      url: "https://disstudies.org/",
      programs: [
        {
          name: "Disability Studies Minor",
          level: "undergraduate",
        },
      ],
    },
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  mockGetSession.mockResolvedValue({ data: { session: null } });
  mockGetCollege.mockResolvedValue(sampleCollege);
  mockGetCollegeReviews.mockResolvedValue([]);
});

it("omits Protecting Student Privacy, puts disability sections first, and avoids duplicate entries", async () => {
  const params = Promise.resolve({ slug: "example-u" });
  let container!: HTMLElement;
  await act(async () => {
    const rendered = render(
      <Suspense fallback={null}>
        <CollegeSlugPage params={params} />
      </Suspense>,
    );
    container = rendered.container;
  });

  expect(await screen.findByText("Example University")).toBeTruthy();

  // Misleading "Protecting Student Privacy" section must be removed
  expect(screen.queryByText(/Protecting Student Privacy/i)).toBeNull();
  expect(screen.queryByText(/needed to unlock ratings/i)).toBeNull();

  // Disability-focused sections appear before general Campus Information
  const headings = screen
    .getAllByRole("heading", { level: 2 })
    .map((h) => h.textContent);
  const a11yIdx = headings.indexOf("Accessibility & Support");
  const communityIdx = headings.indexOf("Disability Community & Studies");
  const cityIdx = headings.findIndex((h) => h?.includes("City Overview"));
  const campusIdx = headings.indexOf("Campus Information");

  expect(a11yIdx).toBeGreaterThanOrEqual(0);
  expect(communityIdx).toBeGreaterThan(a11yIdx);
  expect(cityIdx).toBeGreaterThan(communityIdx);
  expect(campusIdx).toBeGreaterThan(cityIdx);

  // Deduplication: DCC & DS are in DisabilityCommunitySection, not repeated as bare checkmarks
  expect(
    screen.getAllByRole("heading", { name: "Disability Cultural Center" }),
  ).toHaveLength(1);
  expect(screen.queryByText("Disability Studies Program")).toBeNull();
  expect(screen.getByText("Autism Programs / Courses")).toBeTruthy();
  expect(screen.getByText("11.4%")).toBeTruthy();
  expect(screen.getByText("On-campus housing")).toBeTruthy();

  // Institutional designations, CeDaR specialized programs/services (deduped), and AllTransit score
  expect(screen.getByText("HSI")).toBeTruthy();
  expect(screen.getByText("AANAPII")).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Accessibility Programs & Services" }),
  ).toBeTruthy();
  expect(screen.getAllByText("Executive Functioning Coaching")).toHaveLength(1);
  expect(screen.getByText("Captioning & CART")).toBeTruthy();
  expect(screen.getByText("8.6 / 10")).toBeTruthy();

  // General IPEDS campus offerings live in Campus Information; CeDaR counseling stays in Accessibility & Support
  expect(screen.getByText("Academic & career counseling")).toBeTruthy();
  expect(screen.getByText("Long-term counseling")).toBeTruthy();
  expect(
    screen.getAllByText(/last checked December 2026/i).length,
  ).toBeGreaterThanOrEqual(1);

  // Official Website is not duplicated in Campus Information
  expect(screen.queryByText("Official Website")).toBeNull();

  expect(await axeViolations(container)).toEqual([]);
});

it("hides sections turned off in user display preferences", async () => {
  mockGetSession.mockResolvedValue({
    data: {
      session: {
        user: {
          user_metadata: {
            display_preferences: {
              hiddenSections: ["campus_info", "city_diversity"],
              defaultSortBy: "a11y_high_low",
            },
          },
        },
      },
    },
  });
  const params = Promise.resolve({ slug: "example-u" });
  await act(async () => {
    render(
      <Suspense fallback={null}>
        <CollegeSlugPage params={params} />
      </Suspense>,
    );
  });

  expect(await screen.findByText("Example University")).toBeTruthy();
  expect(screen.queryByText("Campus Information")).toBeNull();
  expect(screen.queryByRole("tab", { name: "Diversity" })).toBeNull();
  expect(
    screen
      .getByRole("link", { name: "Manage display settings" })
      .getAttribute("href"),
  ).toBe("/account?tab=settings");
});

it("shows a note when detailed accommodations and services have not been reported", async () => {
  mockGetCollege.mockResolvedValue({
    ...sampleCollege,
    accessibility_info: {
      dso_phone: "555-0100",
      dso_email: "dso@example.edu",
      dso_url: "https://example.edu/dso",
    },
    sources: undefined,
  });
  const params = Promise.resolve({ slug: "example-u" });
  await act(async () => {
    render(
      <Suspense fallback={null}>
        <CollegeSlugPage params={params} />
      </Suspense>,
    );
  });

  expect(await screen.findByText("Example University")).toBeTruthy();
  expect(
    screen.getByText(
      /Detailed accommodations and disability support services have not been reported/i,
    ),
  ).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "submit an update" }).getAttribute("href"),
  ).toBe("/colleges/example-u/edit");
});
