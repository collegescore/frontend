import { renderHook } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { useCollegeSearch } from "./useCollegeSearch";

const { push, filterColleges, searchColleges } = vi.hoisted(() => ({
  push: vi.fn(),
  filterColleges: vi.fn(),
  searchColleges: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("./api", () => ({ filterColleges, searchColleges }));

beforeEach(() => vi.clearAllMocks());
const found = (count: number) =>
  [...Array(count)].map((_, i) => ({ slug: `m${i}` }));

it.each([
  ["opens the only match within the filters", 1, "/colleges/m0"],
  ["lists the matches within the filters", 2, "/search?state=WA&q=seattle"],
  ["says so when none fit the filters", 0, "/search?state=WA&q=seattle"],
])("%s", async (_name, count, path) => {
  window.history.replaceState(null, "", "/search?state=WA&page=2&q=old");
  filterColleges.mockResolvedValue(found(count));
  const { result } = renderHook(() => useCollegeSearch());
  await result.current("seattle");
  expect(filterColleges).toHaveBeenCalledExactlyOnceWith({
    state: "WA",
    q: "seattle",
    limit: 2,
  });
  expect(push).toHaveBeenCalledOnce();
  expect(push.mock.calls[0][0]).toBe(path);
});

it("leaves another page's address out of the search", async () => {
  window.history.replaceState(null, "", "/colleges/c1?tab=2");
  searchColleges.mockResolvedValue(found(2));
  const { result } = renderHook(() => useCollegeSearch());
  await result.current("seattle");
  expect(push.mock.calls[0][0]).toBe("/search?q=seattle");
});
