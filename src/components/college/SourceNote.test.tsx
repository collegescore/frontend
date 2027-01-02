import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axeViolations } from "@/test/axe";
import AccessibilityInfoSection from "./AccessibilityInfoSection";
import CityOverviewSection from "./CityOverviewSection";
import { isOld } from "./SourceNote";
import UniversitySummarySection from "./UniversitySummarySection";

const source = {
  fields: ["dso_phone", "dso_email"],
  checked_at: "2019-01-01T00:00:00+00:00",
  url: "https://www.cedardatabase.org/institution/example",
};

describe("the age of CeDaR details", () => {
  it("shows when they were last checked", async () => {
    const { container } = render(
      <AccessibilityInfoSection
        info={{ dso_phone: "1", dso_email: "a@example.edu", city_overview: {} }}
        cedarSource={source}
      />,
    );
    expect(container.textContent).toContain("Source: CeDaR");
    expect(screen.getByText("January 2019")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /CeDaR/ }).getAttribute("href"),
    ).toBe(source.url);
    fireEvent.click(screen.getByRole("button", { name: "Report an error" }));
    expect(
      screen.getByRole("dialog", { name: "Report an error" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Send by email" }).getAttribute("href"),
    ).toContain("mailto:");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(await axeViolations(container)).toEqual([]);
  });

  it("stays compact when other details came from elsewhere", () => {
    const { container } = render(
      <AccessibilityInfoSection
        info={{ dso_phone: "1", health_services: "Clinic" }}
        cedarSource={source}
      />,
    );
    expect(container.textContent).toContain("Source: CeDaR");
    expect(container.textContent).not.toContain("disability office phone");
  });

  it("is left out when nothing shown is from CeDaR", () => {
    const { container } = render(
      <AccessibilityInfoSection
        info={{ health_services: "Clinic" }}
        cedarSource={source}
      />,
    );
    expect(container.textContent).not.toContain("CeDaR");
  });
});

describe("the warning beside old contact details", () => {
  const info = {
    dso_phone: "1",
    dso_email: "a@b.edu",
    dso_url: "https://b.edu",
  };
  const show = (checked_at: string) =>
    render(
      <AccessibilityInfoSection
        info={info}
        cedarSource={{ ...source, checked_at }}
      />,
    );

  it("names only the details from CeDaR, and is read with their links", async () => {
    const { container } = show("2019-01-01T12:00:00+00:00");
    const warning = screen.getByText(
      /the phone number and email address below/,
    );
    expect(warning.textContent).toBe(
      "May be out of date: the phone number and email address below were last checked in January 2019.",
    );
    const describedBy = (name: RegExp) =>
      screen.getByRole("link", { name }).getAttribute("aria-describedby");
    expect(describedBy(/^1$/)).toBe(warning.id);
    expect(describedBy(/a@b.edu/)).toBe(warning.id);
    expect(describedBy(/Disability Services Office/)).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("is left out for recent details", () => {
    const { container } = show(new Date().toISOString());
    expect(container.textContent).not.toContain("May be out of date");
  });
});

it("counts details as old after three years", () => {
  const now = new Date("2027-01-01T00:00:00Z");
  expect(isOld("2024-01-01T00:00:00Z", now)).toBe(true);
  expect(isOld("2024-01-02T00:00:00Z", now)).toBe(false);
  expect(isOld(undefined, now)).toBe(false);
});

describe.each([
  [
    "College Scorecard",
    (checkedAt?: string) => (
      <UniversitySummarySection
        summary={{ total_enrollment: 10 }}
        checkedAt={checkedAt}
      />
    ),
  ],
  [
    "U.S. Census Bureau",
    (checkedAt?: string) => (
      <CityOverviewSection
        data={{ diversity: { white_percentage: 10 } }}
        diversityCheckedAt={checkedAt}
      />
    ),
  ],
  [
    "U.S. Environmental Protection Agency",
    (checkedAt?: string) => (
      <CityOverviewSection
        data={{
          air_quality: {
            year: 2025,
            median_aqi: 34,
            percentile_90_aqi: 64,
            good_days: 310,
            unhealthy_total_days: 7,
            days_with_aqi: 365,
            max_aqi: 162,
            primary_pollutant: "PM2.5",
            geographic_scope: "county",
            geographic_name: "King, Washington",
          },
        }}
        airQualityCheckedAt={checkedAt}
        city="Seattle"
        state="WA"
      />
    ),
  ],
])("the age of data from the %s", (name, section) => {
  it("is shown only when it is known", () => {
    const { container, rerender } = render(section("2026-12-31T20:00:00Z"));
    expect(container.textContent).toContain(
      `${name} (opens in a new tab) · Last checked December 2026.`,
    );
    rerender(section());
    expect(container.textContent).not.toContain("Last checked");
  });
});

describe("CityOverviewSection DHH community and air quality tabs", () => {
  it("renders DHH community stats and passes axe checks", async () => {
    const { container } = render(
      <CityOverviewSection
        data={{
          dhh_community: {
            total_population: 10000,
            dhh_count: 600,
            dhh_percentage: 6.0,
            young_adult_dhh_count: 75,
            young_adult_dhh_percentage: 2.5,
            under_65_dhh_count: 250,
            under_65_dhh_percentage: 3.1,
            geographic_scope: "place",
            geographic_name: "Seattle city, Washington",
          },
        }}
        diversityCheckedAt="2026-12-31T20:00:00Z"
        city="Seattle"
        state="WA"
      />,
    );
    expect(container.textContent).toContain("Deaf & HoH Community");
    expect(container.textContent).toContain("Young Adults (Ages 18–34)");
    expect(container.textContent).toContain(
      "2.5% of local residents ages 18–34",
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("renders air quality stats and passes axe checks", async () => {
    const { container } = render(
      <CityOverviewSection
        data={{
          air_quality: {
            year: 2025,
            median_aqi: 34,
            percentile_90_aqi: 64,
            good_days: 310,
            unhealthy_total_days: 7,
            days_with_aqi: 365,
            max_aqi: 162,
            primary_pollutant: "PM2.5",
            geographic_scope: "county",
            geographic_name: "King, Washington",
          },
        }}
        airQualityCheckedAt="2026-12-31T20:00:00Z"
        city="Seattle"
        state="WA"
      />,
    );
    expect(container.textContent).toContain("Air Quality");
    expect(container.textContent).toContain("Median Daily AQI");
    expect(container.textContent).toContain("Main pollutant: PM2.5");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("renders terrain and walkability stats and passes axe checks", async () => {
    const { container } = render(
      <CityOverviewSection
        data={{
          terrain: {
            hilliness_label: "Moderately hilly",
            avg_grade_percent: 4.5,
            max_grade_percent: 9.2,
            elevation_relief_m: 45,
            radius_m: 500,
          },
          walkability: {
            walk_score: 88,
            walk_description: "Very Walkable",
            transit_score: 72,
            transit_description: "Excellent Transit",
            source: "Walk Score",
          },
          sidewalk_maps: {
            accessmap: {
              region_key: "wa.seattle",
              region_name: "Seattle, WA",
              url: "https://www.accessmap.app/?region=wa.seattle",
            },
            project_sidewalk: {
              city_id: "seattle-wa",
              city_name: "Seattle, WA",
              url: "https://sidewalk-sea.cs.washington.edu",
            },
          },
        }}
        terrainCheckedAt="2027-01-01T12:00:00Z"
        walkabilityCheckedAt="2027-01-01T12:00:00Z"
        sidewalkMapsCheckedAt="2027-01-01T12:00:00Z"
        city="Seattle"
        state="WA"
      />,
    );
    expect(container.textContent).toContain("Terrain & Walkability");
    expect(container.textContent).toContain("Moderately hilly");
    expect(container.textContent).toContain("88 / 100");
    expect(container.textContent).toContain("Open AccessMap for Seattle, WA");
    expect(container.textContent).toContain(
      "Explore Project Sidewalk in Seattle, WA",
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
