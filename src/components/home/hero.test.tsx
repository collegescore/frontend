import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import HeroSection from "./Hero";

const { push, searchColleges } = vi.hoisted(() => ({
  push: vi.fn(),
  searchColleges: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/api", () => ({ searchColleges }));
vi.mock("@/config/flag", () => ({
  FEATURE_FLAGS: { allowSearchAllSchools: true, isSearchEnabled: true },
}));

beforeEach(() => {
  vi.clearAllMocks();
  searchColleges.mockResolvedValue([
    { slug: "test-college-wa", name: "Test College", city: "X", state: "WA" },
  ]);
});

it("opens the college's page when it is chosen", async () => {
  const { container } = render(<HeroSection />);
  expect(screen.queryByRole("link", { name: /review/i })).toBeNull();
  const box = screen.getByRole("combobox");
  fireEvent.change(box, { target: { value: "Test" } });
  const option = await screen.findByRole("option", { name: /Test College/ });
  expect(push).not.toHaveBeenCalled();
  fireEvent.click(option);
  await waitFor(() =>
    expect(push).toHaveBeenCalledWith("/colleges/test-college-wa"),
  );
  expect(await axeViolations(container)).toEqual([]);
});

it("shows every match when Return is pressed", async () => {
  searchColleges.mockResolvedValue([
    { slug: "test-college-wa", name: "Test College", city: "X", state: "WA" },
    { slug: "other-wa", name: "Other College", city: "X", state: "WA" },
  ]);
  render(<HeroSection />);
  const box = screen.getByRole("combobox");
  act(() => box.focus());
  fireEvent.keyDown(box, { key: "Enter" });
  expect(push).not.toHaveBeenCalled();

  fireEvent.change(box, { target: { value: "washington seattle" } });
  const option = await screen.findByRole("option", { name: /Test College/ });
  // A mouse resting over the list doesn't choose anything
  fireEvent.mouseMove(option);
  fireEvent.keyDown(box, { key: "Enter" });
  await waitFor(() =>
    expect(push).toHaveBeenCalledExactlyOnceWith(
      "/search?q=washington+seattle",
    ),
  );
  expect(screen.queryByRole("option")).toBeNull();
});

it("opens a college chosen with the arrow keys", async () => {
  render(<HeroSection />);
  const box = screen.getByRole("combobox");
  act(() => box.focus());
  fireEvent.change(box, { target: { value: "Test" } });
  await screen.findByRole("option", { name: /Test College/ });
  fireEvent.keyDown(box, { key: "ArrowDown" });
  fireEvent.keyDown(box, { key: "Enter" });
  expect(push).toHaveBeenCalledExactlyOnceWith("/colleges/test-college-wa");
});

it.each([
  [
    "opens the college when it is the only match",
    true,
    "/colleges/test-college-wa",
  ],
  [
    "shows the search page if the matches can't be loaded",
    false,
    "/search?q=Test",
  ],
])("%s", async (_name, works, path) => {
  if (!works) searchColleges.mockRejectedValue(new Error("Offline"));
  render(<HeroSection />);
  const box = screen.getByRole("combobox");
  act(() => box.focus());
  fireEvent.change(box, { target: { value: "Test" } });
  fireEvent.keyDown(box, { key: "Enter" });
  await waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith(path));
});
