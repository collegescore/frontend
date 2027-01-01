import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axeViolations } from "@/test/axe";
import AccessibilityInfoSection from "./AccessibilityInfoSection";
import CityOverviewSection from "./CityOverviewSection";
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
    expect(container.textContent).toContain("This information is from CeDaR");
    expect(screen.getByText("last checked in January 2019")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /CeDaR/ }).getAttribute("href"),
    ).toBe(source.url);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("names them when other details came from elsewhere", () => {
    const { container } = render(
      <AccessibilityInfoSection
        info={{ dso_phone: "1", health_services: "Clinic" }}
        cedarSource={source}
      />,
    );
    expect(container.textContent).toContain(
      "Some of this information (disability office phone) is from CeDaR",
    );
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
])("the age of data from the %s", (name, section) => {
  it("is shown only when it is known", () => {
    const { container, rerender } = render(section("2026-12-31T20:00:00Z"));
    expect(container.textContent).toContain(
      `${name} (opens in a new tab) and was last checked in December 2026.`,
    );
    rerender(section());
    expect(container.textContent).not.toContain("last checked");
  });
});
