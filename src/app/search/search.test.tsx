import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import SearchPage from "./page";

const { router, address } = vi.hoisted(() => ({
  router: { push: vi.fn() },
  address: { query: "" },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(address.query),
}));
vi.mock("@/lib/supabaseClient", () => ({
  supabase: {
    auth: {
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
    },
  },
}));
vi.mock("@/config/flag", () => ({ FEATURE_FLAGS: { isSearchEnabled: true } }));
vi.mock("@/components/search/Hero", () => ({ default: () => null }));

const fetchMock = vi.fn();
let count: number;

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/search");
  vi.stubGlobal("fetch", fetchMock);
  count = 30;
  fetchMock.mockImplementation(async (url: string) => {
    if (url.includes("/filter/count")) return Response.json(count);
    const slug = new URL(url).pathname.match(/colleges\/(c\d)$/)?.[1];
    if (slug) return Response.json({ slug, name: `College ${slug[1]}` });
    const page = new URL(url).searchParams.get("page");
    const college = { slug: `c${page}`, name: `College ${page}`, ratings: {} };
    return Response.json(count ? [college] : []);
  });
});

it("moves between pages and keeps the filters", async () => {
  address.query = "state=WA&page=2";
  const { container, rerender } = render(<SearchPage />);
  expect(await screen.findByText("College 2")).toBeTruthy();
  expect(screen.getByText("30 colleges")).toBeTruthy();
  const asked = fetchMock.mock.calls.map(([url]) => new URL(url).searchParams);
  expect(asked.every((query) => query.get("state") === "WA")).toBe(true);
  expect(await axeViolations(container)).toEqual([]);

  fireEvent.click(screen.getByRole("button", { name: "Go to page 3" }));
  expect(router.push).toHaveBeenCalledWith("/search?state=WA&page=3", {
    scroll: false,
  });
  expect(document.activeElement?.tagName).toBe("H2");
  address.query = "state=WA&page=3";
  rerender(<SearchPage />);
  expect(await screen.findByText("College 3")).toBeTruthy();
  expect(screen.getByText("30 colleges. Page 3 of 3 loaded.")).toBeTruthy();
});

it("applies a filter at once, and goes back to the first page", async () => {
  address.query = "state=WA&page=3";
  render(<SearchPage />);
  await screen.findByText("College 3");
  fireEvent.click(
    screen.getByRole("button", { name: /^Specialized Disability Programs/ }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: /^Disability Centers & Courses/ }),
  );
  const autism = screen.getByRole("checkbox", { name: /^Autism/ });
  const braille = screen.getByRole("checkbox", { name: /^Braille/ });
  fireEvent.click(autism);
  fireEvent.click(braille);
  await waitFor(() => expect(router.push).toHaveBeenCalled());
  // Two quick choices make one search, without moving the page
  expect(router.push).toHaveBeenCalledTimes(1);
  const [path, options] = router.push.mock.calls[0];
  expect(path).toContain("state=WA");
  expect(path).toContain("has_autism_program=true");
  expect(path).toContain("has_braille_courses=true");
  expect(path).not.toContain("page");
  expect(options).toEqual({ scroll: false });

  fireEvent.click(screen.getByRole("button", { name: "Show 30 colleges" }));
  expect(document.activeElement?.tagName).toBe("H2");
});

it("keeps a newer choice when an older address arrives, but follows Back", async () => {
  address.query = "";
  const { rerender } = render(<SearchPage />);
  await screen.findByText("College 1");
  const box = (name: RegExp) =>
    screen.getByRole<HTMLInputElement>("checkbox", { name });
  const arrive = (query: string) => {
    address.query = query;
    rerender(<SearchPage />);
  };
  const start = "sort_by=a11y_high_low";
  fireEvent.click(
    screen.getByRole("button", { name: /^Specialized Disability Programs/ }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: /^Disability Centers & Courses/ }),
  );
  fireEvent.click(box(/^Autism/));
  await waitFor(() => expect(router.push).toHaveBeenCalledTimes(1));
  fireEvent.click(box(/^Braille/));
  arrive(`${start}&has_autism_program=true`);
  expect(box(/^Braille/).checked).toBe(true);
  await waitFor(() => expect(router.push).toHaveBeenCalledTimes(2));
  expect(router.push.mock.calls[1][0]).toContain("has_autism_program=true");
  arrive(`${start}&has_autism_program=true&has_braille_courses=true`);
  expect(box(/^Autism/).checked).toBe(true);

  window.dispatchEvent(new PopStateEvent("popstate"));
  arrive(`${start}&has_autism_program=true`);
  expect(box(/^Braille/).checked).toBe(false);
  expect(box(/^Autism/).checked).toBe(true);
  await screen.findByText("College 1");
});

it("says when nothing matches", async () => {
  address.query = "min_safety=5";
  count = 0;
  render(<SearchPage />);
  expect(
    (await screen.findAllByText("No colleges match your filters.")).length,
  ).toBeGreaterThan(0);
  expect(screen.queryByRole("navigation")).toBeNull();
});

it("forwards institutional, CEDAR, and min_a11y filters to the backend", async () => {
  address.query =
    "has_detailed_info=true&school_type=4-year&school_ownership=Public&campus_size=medium&has_asl_program=true&has_braille_courses=true&has_autism_program=true&has_disability_coaching=true&min_a11y=4";
  render(<SearchPage />);
  await screen.findByText("College 1");
  const asked = fetchMock.mock.calls.map(([url]) => new URL(url).searchParams);
  expect(asked.every((q) => q.get("has_detailed_info") === "true")).toBe(true);
  expect(asked.every((q) => q.get("school_type") === "4-year")).toBe(true);
  expect(asked.every((q) => q.get("school_ownership") === "Public")).toBe(true);
  expect(asked.every((q) => q.get("campus_size") === "medium")).toBe(true);
  expect(asked.every((q) => q.get("has_asl_program") === "true")).toBe(true);
  expect(asked.every((q) => q.get("has_braille_courses") === "true")).toBe(
    true,
  );
  expect(asked.every((q) => q.get("has_autism_program") === "true")).toBe(true);
  expect(asked.every((q) => q.get("has_disability_coaching") === "true")).toBe(
    true,
  );
  expect(asked.every((q) => q.get("min_a11y") === "4")).toBe(true);
});

it("keeps the colleges picked to compare in the address", async () => {
  const visit = (query: string) => {
    window.history.replaceState(null, "", `/search?${query}`);
    address.query = query;
  };
  visit("state=WA&page=2&compare=c1");
  const { container, rerender } = render(<SearchPage />);
  const follow = () => {
    address.query = window.location.search;
    rerender(<SearchPage />);
  };
  // With only 1 college selected, the sidebar Compare box stays hidden
  await screen.findByText("College 2");
  expect(screen.queryByRole("heading", { name: "Compare" })).toBeNull();
  expect(screen.queryByRole("link", { name: /^Compare/ })).toBeNull();

  fireEvent.click(
    await screen.findByRole("button", { name: "Compare College 2" }),
  );
  follow();
  // Once 2+ colleges are selected, the Compare box appears with both colleges
  await screen.findByRole("button", {
    name: "Remove College 1 from comparison",
  });
  expect(new URLSearchParams(address.query).get("compare")).toBe("c1,c2");
  expect(new URLSearchParams(address.query).get("state")).toBe("WA");
  expect(
    screen.getByText("College 2 added. 2 of 3 colleges selected to compare."),
  ).toBeTruthy();
  for (const link of screen.getAllByRole("link", {
    name: "Compare 2 colleges",
  }))
    expect(link.getAttribute("href")).toBe("/compare?colleges=c1,c2");
  expect(await axeViolations(container)).toEqual([]);

  fireEvent.click(screen.getByRole("button", { name: "Reset Filters" }));
  await waitFor(() => expect(router.push).toHaveBeenCalled());
  expect(router.push.mock.calls[0][0]).toContain("compare=c1%2Cc2");

  fireEvent.click(
    screen.getByRole("button", { name: "Remove College 1 from comparison" }),
  );
  follow();
  expect(new URLSearchParams(address.query).get("compare")).toBe("c2");
  expect(screen.queryByRole("heading", { name: "Compare" })).toBeNull();
});

it("opens and closes the filters, and says how many are on", async () => {
  address.query = "sort_by=alphabetical&state=WA&has_autism_program=true";
  const { container } = render(<SearchPage />);
  await screen.findByText("College 1");
  const toggle = screen.getByRole("button", { name: "Show filters (2 on)" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(toggle);
  expect(toggle.textContent).toBe("Hide filters (2 on)");
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(await axeViolations(container)).toEqual([]);

  fireEvent.click(screen.getByRole("button", { name: "Show 30 colleges" }));
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement?.textContent).toBe("30 colleges");
});

it("shows the matches for a search, keeps it with filters, and clears it", async () => {
  address.query = "q=washington+seattle&state=WA&page=2";
  window.history.replaceState(null, "", `/search?${address.query}`);
  const { container } = render(<SearchPage />);
  await screen.findByText("College 2");
  expect(
    screen.getByRole("heading", {
      name: "30 colleges for “washington seattle”",
    }),
  ).toBeTruthy();
  const asked = fetchMock.mock.calls.map(([url]) => new URL(url).searchParams);
  expect(asked.every((a) => a.get("q") === "washington seattle")).toBe(true);
  expect(await axeViolations(container)).toEqual([]);

  fireEvent.click(
    screen.getByRole("button", { name: /^Specialized Disability Programs/ }),
  );
  fireEvent.click(screen.getByRole("checkbox", { name: /^Autism/ }));
  await waitFor(() => expect(router.push).toHaveBeenCalled());
  expect(router.push.mock.calls[0][0]).toContain("q=washington+seattle");

  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(router.push).toHaveBeenLastCalledWith("/search?state=WA", {
    scroll: false,
  });
  expect(document.activeElement?.tagName).toBe("H2");
});

it("lets users change ranking order and filter by physical/environmental accessibility", async () => {
  address.query = "state=WA";
  const { container } = render(<SearchPage />);
  await screen.findByText("College 1");

  // Ranking selector is at the top of the sidebar
  const rankSelect = screen.getByRole("combobox", { name: "Rank By" });
  fireEvent.change(rankSelect, { target: { value: "flattest_campus" } });
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith(
      expect.stringContaining("sort_by=flattest_campus"),
      { scroll: false },
    ),
  );
  expect(router.push).toHaveBeenCalledWith(
    expect.stringContaining("state=WA"),
    { scroll: false },
  );

  // Expand Physical & City Accessibility and select filters
  fireEvent.click(
    screen.getByRole("button", { name: /^Physical & City Accessibility/ }),
  );
  fireEvent.change(screen.getByLabelText("Campus Terrain"), {
    target: { value: "flat" },
  });
  fireEvent.click(screen.getByRole("checkbox", { name: /Good air quality/i }));
  fireEvent.click(
    screen.getByRole("checkbox", { name: /Accessible sidewalk map/i }),
  );
  await waitFor(() => expect(router.push).toHaveBeenCalledTimes(2));
  const lastUrl = router.push.mock.calls[1][0];
  expect(lastUrl).toContain("terrain=flat");
  expect(lastUrl).toContain("good_air_quality=true");
  expect(lastUrl).toContain("has_sidewalk_map=true");
  expect(await axeViolations(container)).toEqual([]);
});

it("supports collapsible headings and CeDaR/IPEDS service & accommodation filters", async () => {
  address.query = "";
  const { container } = render(<SearchPage />);
  await screen.findByText("College 1");

  // All sections start collapsed when no filters in them are active
  const basicsToggle = screen.getByRole("button", {
    name: /^Location & School Basics/,
  });
  const scoresToggle = screen.getByRole("button", {
    name: /^Minimum Scores/,
  });
  const servicesToggle = screen.getByRole("button", {
    name: /^Disability Support Services/,
  });
  expect(basicsToggle.getAttribute("aria-expanded")).toBe("false");
  expect(scoresToggle.getAttribute("aria-expanded")).toBe("false");
  expect(servicesToggle.getAttribute("aria-expanded")).toBe("false");

  // Expand Basics, then collapse it again
  fireEvent.click(basicsToggle);
  expect(basicsToggle.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(basicsToggle);
  expect(basicsToggle.getAttribute("aria-expanded")).toBe("false");

  // Expand CeDaR services, accommodations, counseling, and IPEDS campus services
  fireEvent.click(servicesToggle);
  fireEvent.click(screen.getByRole("button", { name: /^Accommodations/ }));
  fireEvent.click(
    screen.getByRole("button", { name: /^Counseling & Mental Health/ }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: /^Campus & Online Services/ }),
  );

  fireEvent.click(
    screen.getByRole("checkbox", { name: /Mentoring for disabled students/i }),
  );
  fireEvent.click(
    screen.getByRole("checkbox", { name: /Sign language interpreters/i }),
  );
  fireEvent.click(
    screen.getByRole("checkbox", { name: /Long-term counseling/i }),
  );
  fireEvent.click(screen.getByRole("checkbox", { name: /On-campus housing/i }));

  await waitFor(() => expect(router.push).toHaveBeenCalledTimes(1));
  const url = router.push.mock.calls[0][0];
  expect(url).toContain("services=mentoring");
  expect(url).toContain("accommodations=interpreters");
  expect(url).toContain("counseling=long_term");
  expect(url).toContain("campus_services=on_campus_housing");
  expect(await axeViolations(container)).toEqual([]);
});
