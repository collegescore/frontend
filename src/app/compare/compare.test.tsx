import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import ComparePage from "./page";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}));
vi.mock("@/lib/supabaseClient", () => ({ supabase: {} }));
vi.mock("@/config/flag", () => ({ FEATURE_FLAGS: { isSearchEnabled: true } }));

const fetchMock = vi.fn(async (url: string) => {
  const slug = new URL(url).pathname.split("/").pop() ?? "";
  return slug === "gone"
    ? Response.json({ detail: "Not found" }, { status: 404 })
    : Response.json({ slug, name: `College ${slug.toUpperCase()}` });
});
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
});
const visit = (query: string) => {
  window.history.replaceState(null, "", `/compare${query}`);
  return render(<ComparePage />);
};

it("compares the colleges in the address, and can remove one", async () => {
  const { container, rerender } = visit("?colleges=a,b,a");
  expect(
    await screen.findByRole("columnheader", { name: "College A" }),
  ).toBeTruthy();
  expect(screen.getByRole("columnheader", { name: "College B" })).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(
    screen.getByRole("link", { name: "Change colleges" }).getAttribute("href"),
  ).toBe("/search?compare=a%2Cb");
  expect(await axeViolations(container)).toEqual([]);

  fireEvent.click(screen.getByRole("button", { name: /^Remove College A/ }));
  rerender(<ComparePage />);
  expect(window.location.search).toBe("?colleges=b");
  expect(screen.queryByRole("columnheader", { name: "College A" })).toBeNull();
  expect(screen.getByText("College A removed.")).toBeTruthy();
  expect(document.activeElement?.textContent).toBe("Compare colleges");
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it("still shows the others when one can't be loaded", async () => {
  visit("?colleges=a,gone");
  expect(
    await screen.findByRole("columnheader", { name: "College A" }),
  ).toBeTruthy();
  expect(screen.getByRole("alert").textContent).toContain(
    "We couldn't load gone.",
  );
});

it("points to the search when no colleges are chosen", async () => {
  const { container } = visit("");
  expect(
    screen.getByRole("link", { name: "Search colleges" }).getAttribute("href"),
  ).toBe("/search");
  expect(screen.queryByRole("table")).toBeNull();
  expect(await axeViolations(container)).toEqual([]);
});
