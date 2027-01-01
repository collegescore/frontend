import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { axeViolations } from "@/test/axe";
import type { College } from "@/types/college";
import CampusLinks, { webLink } from "./CampusLinks";

const college: College = {
  id: 1,
  slug: "test-wa",
  name: "Test College",
  city: "X",
  state: "WA",
  inst_url: "www.test.edu/",
  accessibility_info: { dso_url: "http://test.edu/access" },
};

it.each([
  ["www.test.edu/", "https://www.test.edu/"],
  [" http://test.edu/a?b=c ", "http://test.edu/a?b=c"],
  ["NA", null],
  ["", null],
  [null, null],
  ["javascript:alert(1)", null],
  ["javascript://test.edu/%0aalert(1)", null],
])("makes a safe link from %s", (address, link) => {
  expect(webLink(address)).toBe(link);
});

it("names each icon link, and its college", async () => {
  const { container } = render(
    <CampusLinks college={college} variant="icons" />,
  );
  const [site, office] = screen.getAllByRole("link");
  expect(site.getAttribute("aria-label")).toBe(
    "College website, Test College (opens in a new tab)",
  );
  expect(site.getAttribute("href")).toBe("https://www.test.edu/");
  expect(office.getAttribute("aria-label")).toBe(
    "Disability office website (may be out of date), Test College (opens in a new tab)",
  );
  expect(office.getAttribute("href")).toBe("http://test.edu/access");
  expect(await axeViolations(container)).toEqual([]);
});

it("warns beside an old disability office link only", async () => {
  const cedar = { fields: ["dso_url"], checked_at: "2019-01-01" };
  const { container, rerender } = render(
    <CampusLinks
      college={{ ...college, sources: { cedar } }}
      variant="buttons"
    />,
  );
  const office = screen.getByRole("link", { name: /^Disability office/ });
  const note = screen.getByText(/last checked in January 2019/);
  expect(office.getAttribute("aria-describedby")).toBe(note.id);
  expect(await axeViolations(container)).toEqual([]);

  rerender(<CampusLinks college={college} variant="buttons" />);
  expect(screen.queryByText(/last checked/)).toBeNull();
});

it("leaves out the links there are not", () => {
  const { container } = render(
    <CampusLinks
      college={{ ...college, inst_url: "NA", accessibility_info: undefined }}
      variant="buttons"
    />,
  );
  expect(container.textContent).toBe("");
});
