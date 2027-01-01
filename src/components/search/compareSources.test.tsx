import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { axeViolations } from "@/test/axe";
import type { College } from "@/types/college";
import { toCompareCollege } from "./CompareData";
import CompareTable from "./CompareTable";

const college = (name: string, extra: Partial<College>) =>
  toCompareCollege({
    id: 1,
    slug: name.toLowerCase(),
    name,
    city: "Town",
    state: "WA",
    ...extra,
  });
const show = (...colleges: ReturnType<typeof college>[]) =>
  render(<CompareTable colleges={colleges} onRemove={() => {}} />);
const notes = () =>
  screen.getAllByRole("listitem").map((item) => item.textContent);

it("gives one date when the colleges share it, and names them when they do not", async () => {
  const scorecard = { checked_at: "2026-12-31T00:00:00Z" };
  const { container } = show(
    college("A", {
      university_summary: { total_enrollment: 10 },
      accessibility_info: { accommodations_provided: ["Notes"] },
      sources: {
        scorecard,
        cedar: {
          fields: ["accommodations_provided"],
          checked_at: "2019-01-01T12:00:00Z",
        },
      },
    }),
    college("B", {
      university_summary: { total_enrollment: 20 },
      accessibility_info: {
        city_overview: { diversity: { white_percentage: 40 } },
      },
      sources: { scorecard, census: { checked_at: "2026-12-31T00:00:00Z" } },
    }),
    college("C", {
      accessibility_info: {
        city_overview: { diversity: { white_percentage: 50 } },
      },
      sources: {},
    }),
  );
  expect(notes()).toEqual([
    "Campus facts and student demographics are from the U.S. Department of Education's College Scorecard, downloaded in December 2026. The figures describe earlier years.",
    "City demographics are from the U.S. Census Bureau, downloaded in December 2026 (B); an unknown month (C). The figures describe earlier years.",
    "Disability services and accommodations from CeDaR were last checked in January 2019. Older details may have changed, so please confirm them with the college.",
  ]);
  expect(await axeViolations(container)).toEqual([]);
});

it("credits the college for its own details", () => {
  show(
    college("A", {
      accessibility_info: { dso_phone: "1" },
      sources: { college: { checked_at: "2026-11-02T00:00:00Z" } },
    }),
  );
  expect(notes()).toEqual([
    "Disability services and accommodations provided by the college were last updated in November 2026.",
  ]);
});

it("says nothing when there is nothing to date", () => {
  show(
    college("A", { sources: {} }),
    college("Still loading", { university_summary: { total_enrollment: 10 } }),
  );
  expect(screen.queryByText("Sources and dates")).toBeNull();
});
