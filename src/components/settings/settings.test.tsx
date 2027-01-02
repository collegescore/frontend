import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import CollegeCard from "@/components/common/CollegeCard";
import FilterSidebar from "@/components/search/FilterSidebar";
import { axeViolations } from "@/test/axe";
import type { College } from "@/types/college";
import type { SearchFilters } from "@/types/search_filters";
import SettingsView from "./SettingsView";

vi.mock("@/components/common/SaveButton", () => ({ default: () => null }));

beforeEach(() => {
  // Not every version of Node has this in tests
  const saved = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  });
});

const college: College = {
  id: 1,
  slug: "test-wa",
  name: "Test College",
  city: "X",
  state: "WA",
  accessibility_info: {
    has_disability_cultural_center: true,
    has_autism_program: true,
    has_asl_program: true,
    has_disability_testing: true,
  },
  university_summary: {
    student_demographics: { completion_rate: 80, white_percentage: 50 },
  },
};

const check = (name: string) =>
  fireEvent.click(screen.getByRole("checkbox", { name }));

it("changes what the cards show, and clears the choices", async () => {
  const { container } = render(
    <>
      <SettingsView />
      <CollegeCard college={college} />
    </>,
  );
  const card = () => screen.getByRole("article").textContent;
  expect(card()).not.toContain("Testing");
  expect(card()).toContain("80% grad");
  expect(card()).toContain("50% White");

  check("Diagnostic testing");
  check("Graduation rate");
  check("Race and ethnicity of students");
  expect(card()).toContain("Accessibility features: Diagnostic testing");
  expect(card()).toContain("Testing");
  expect(card()).not.toContain("80% grad");
  expect(card()).not.toContain("50% White");
  expect(await axeViolations(container)).toEqual([]);

  fireEvent.click(screen.getByRole("button", { name: "Clear my choices" }));
  expect(card()).toContain("80% grad");
  expect(localStorage.getItem("viewChoices")).toBeNull();
  expect(document.activeElement?.textContent).toBe("Settings");
});

it("filters by everything someone is looking for in one step", () => {
  vi.useFakeTimers();
  const onApply = vi.fn();
  render(
    <>
      <SettingsView />
      <FilterSidebar
        currentFilters={{ state: "WA" } as SearchFilters}
        onApply={onApply}
        resultCount={1}
        onShowResults={() => {}}
      />
    </>,
  );
  expect(screen.queryByRole("checkbox", { name: /everything/ })).toBeNull();
  check("Autism program");
  check("Learning disability and ADHD program");
  fireEvent.click(
    screen.getByRole("checkbox", { name: /everything I’m looking for \(2\)/ }),
  );
  vi.runAllTimers();
  vi.useRealTimers();
  expect(onApply).toHaveBeenCalledExactlyOnceWith({
    state: "WA",
    has_autism_program: true,
    has_ld_adhd_program: true,
  });
});
