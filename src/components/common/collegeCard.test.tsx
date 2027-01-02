import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CollegeCard from "./CollegeCard";
import {
  formatEnrollment,
  getAccessibilityHighlights,
  getCampusMeta,
  getDiversitySummary,
  getQuickMetrics,
} from "./collegeCardData";
import { axeViolations } from "@/test/axe";
import type { College } from "@/types/college";

vi.mock("@/lib/supabaseClient", () => ({
  supabase: {
    auth: {
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
    },
  },
}));
vi.mock("./SaveButton", () => ({ default: () => null }));

const richCollege: College = {
  id: 1,
  slug: "university-of-washington-seattle-wa",
  name: "University of Washington",
  city: "Seattle",
  state: "WA",
  university_type: "Public Research University",
  hbcu: false,
  his: true,
  num_reviews: 0,
  ratings: {
    a11y_overall: null,
    safety_overall: null,
    inclusivity_overall: null,
  },
  university_summary: {
    school_ownership: "Public",
    school_type: "4-year",
    total_enrollment: 52400,
    student_demographics: {
      white_percentage: 33.2,
      asian_percentage: 27.4,
      hispanic_percentage: 10.1,
      black_percentage: 4.5,
      first_generation_percentage: 34.4,
      completion_rate: 84.2,
    },
  },
  accessibility_info: {
    dso_url: "https://depts.washington.edu/uwdrs/",
    has_disability_cultural_center: true,
    has_asl_program: true,
    has_autism_program: true,
    has_disability_coaching: true,
    city_overview: {
      transit_accessibility: {
        overall_score: 82.4,
      },
    },
  },
};

describe("collegeCardData helpers", () => {
  it("formats enrollments compactly", () => {
    expect(formatEnrollment(52400)).toEqual({
      short: "52.4k",
      full: "52,400 students",
    });
    expect(formatEnrollment(10000)).toEqual({
      short: "10k",
      full: "10,000 students",
    });
    expect(formatEnrollment(850)).toEqual({
      short: "850",
      full: "850 students",
    });
    expect(formatEnrollment(0)).toBeNull();
    expect(formatEnrollment(null)).toBeNull();
  });

  it("builds campus metadata with designations and falls back to university_type", () => {
    const meta = getCampusMeta(richCollege);
    expect(meta.visualParts).toEqual([
      "Seattle, WA",
      "Public",
      "4-yr",
      "52.4k",
      "HSI",
    ]);
    expect(meta.accessibleText).toContain("52,400 students");
    expect(meta.accessibleText).toContain("Hispanic-Serving Institution");

    const sparse = getCampusMeta({
      id: 2,
      slug: "sparse",
      name: "Sparse College",
      city: "Ames",
      state: "IA",
      university_type: "Liberal Arts College",
    });
    expect(sparse.visualParts).toEqual(["Ames, IA", "Liberal Arts College"]);
  });

  it("prioritizes active search filters in accessibility highlights and counts overflow", () => {
    const highlights = getAccessibilityHighlights(
      richCollege,
      { has_disability_coaching: true },
      3,
    );
    expect(highlights.visible.map((b) => b.key)).toEqual([
      "has_disability_coaching",
      "has_disability_cultural_center",
      "has_autism_program",
    ]);
    expect(highlights.visible[0].matched).toBe(true);
    expect(highlights.overflowCount).toBe(1);
  });

  it("falls back to DSO Contact Listed when no specialized programs are flagged", () => {
    const dsoOnly: College = {
      id: 3,
      slug: "dso-only",
      name: "DSO College",
      city: "Portland",
      state: "OR",
      accessibility_info: { dso_email: "dso@example.edu" },
    };
    const highlights = getAccessibilityHighlights(dsoOnly);
    expect(highlights.visible).toHaveLength(1);
    expect(highlights.visible[0].label).toBe("DSO Contact Listed");
  });

  it("extracts quick metrics and diversity summary", () => {
    expect(getQuickMetrics(richCollege).map((m) => m.visual)).toEqual([
      "Transit 82/100",
      "34% 1st-gen",
      "84% grad in 8 yrs",
    ]);

    const div = getDiversitySummary(richCollege);
    expect(div?.visualSummary).toBe("33% White · 27% Asian");
    expect(div?.accessibleSummary).toBe(
      "Student demographics: 33 percent White, 27 percent Asian, 10 percent Hispanic or Latino",
    );
  });
});

describe("CollegeCard (card variant)", () => {
  it("packs campus facts, highlights, metrics, diversity bar, and collapses unrated state into footer", async () => {
    const { container } = render(
      <CollegeCard
        college={richCollege}
        activeFilters={{ has_asl_program: true }}
      />,
    );

    expect(screen.getByText("University of Washington")).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "University of Washington" })
        .getAttribute("href"),
    ).toBe("/colleges/university-of-washington-seattle-wa");
    expect(screen.queryByText("See More")).toBeNull();
    expect(
      screen.getByText("Seattle, WA · Public · 4-yr · 52.4k · HSI"),
    ).toBeTruthy();
    expect(screen.getByText("ASL Program")).toBeTruthy();
    expect(screen.getByText("+1")).toBeTruthy();
    expect(
      screen.getByText("Transit 82/100 · 34% 1st-gen · 84% grad in 8 yrs"),
    ).toBeTruthy();
    expect(screen.getByText("33% White · 27% Asian")).toBeTruthy();
    // Collapsed into footer once, without duplicate "0 reviews"
    expect(screen.getAllByText("No ratings yet")).toHaveLength(1);
    expect(screen.queryByText("0 reviews")).toBeNull();

    expect(await axeViolations(container)).toEqual([]);
  });

  it("shows compact ratings and review count when rated", async () => {
    const rated: College = {
      ...richCollege,
      num_reviews: 12,
      ratings: {
        a11y_overall: 4.3,
        safety_overall: 4.1,
        inclusivity_overall: 4.5,
      },
    };
    const { container } = render(<CollegeCard college={rated} />);

    expect(
      screen.getByText("4.3 out of 5 stars for Accessibility"),
    ).toBeTruthy();
    expect(screen.getByText("12 reviews")).toBeTruthy();
    expect(screen.queryByText("Based on community reviews")).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("renders cleanly when optional metadata is missing", async () => {
    const minimal: College = {
      id: 4,
      slug: "minimal",
      name: "Minimal College",
      city: "Boise",
      state: "ID",
    };
    const { container } = render(<CollegeCard college={minimal} />);
    expect(screen.getByText("Minimal College")).toBeTruthy();
    expect(screen.getByText("Boise, ID")).toBeTruthy();
    expect(screen.getByText("No ratings yet")).toBeTruthy();
    expect(await axeViolations(container)).toEqual([]);
  });
});

it("links each card to the review form for that college", async () => {
  const { container } = render(<CollegeCard college={richCollege} />);
  const link = screen.getByRole("link", {
    name: "Rate University of Washington",
  });
  expect(link.textContent).toBe("Rate");
  expect(link.getAttribute("href")).toBe(
    "/review/university-of-washington-seattle-wa",
  );
  expect(await axeViolations(container)).toEqual([]);
});

it("puts the college page's buttons together, without a box for no ratings", async () => {
  const { container } = render(
    <CollegeCard
      variant="hero"
      college={{ ...richCollege, inst_url: "www.uw.edu", ratings: {} }}
    />,
  );
  const site = screen.getByRole("link", { name: /^College website/ });
  const review = screen.getByRole("link", { name: "Add Review" });
  expect(review.parentElement).toBe(site.parentElement);
  expect(container.textContent).not.toContain("No ratings yet");
  expect(await axeViolations(container)).toEqual([]);
});
