import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { axeViolations } from "@/test/axe";
import RatingsSection from "./RatingsSection";

it("says so when a college has no ratings, instead of showing 0", async () => {
  const { container } = render(
    <RatingsSection
      ratings={{
        a11y_overall: null,
        safety_overall: null,
        inclusivity_overall: null,
      }}
    />,
  );
  expect(container.textContent).toBe("No ratings yet");
  expect(await axeViolations(container)).toEqual([]);
});

it("shows the ratings there are, and marks a missing one", () => {
  const { container } = render(
    <RatingsSection ratings={{ a11y_overall: 3.5, safety_overall: null }} />,
  );
  expect(screen.getByText("3.5 out of 5 stars for Accessibility")).toBeTruthy();
  expect(screen.getByText("No ratings yet for Safety")).toBeTruthy();
  expect(container.textContent).not.toContain("0 out of 5");
  expect(container.textContent).toContain("Based on community reviews");
});
