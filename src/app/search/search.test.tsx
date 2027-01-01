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
vi.mock("@/lib/supabaseClient", () => ({ supabase: {} }));
vi.mock("@/config/flag", () => ({ FEATURE_FLAGS: { isSearchEnabled: true } }));
vi.mock("@/components/search/Hero", () => ({ default: () => null }));

const fetchMock = vi.fn();
let count: number;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
  count = 30;
  fetchMock.mockImplementation(async (url: string) => {
    if (url.includes("/filter/count")) return Response.json(count);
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
  expect(document.activeElement?.textContent).toBe("Explore Universities");
  address.query = "state=WA&page=3";
  rerender(<SearchPage />);
  expect(await screen.findByText("College 3")).toBeTruthy();
  expect(screen.getByText("Page 3 of 3 loaded.")).toBeTruthy();
});

it("goes back to the first page when filters are applied", async () => {
  address.query = "state=WA&page=3";
  render(<SearchPage />);
  await screen.findByText("College 3");
  fireEvent.click(screen.getByRole("button", { name: "Apply Filters" }));
  await waitFor(() => expect(router.push).toHaveBeenCalled());
  const [path] = router.push.mock.calls[0];
  expect(path).toContain("state=WA");
  expect(path).not.toContain("page");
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
