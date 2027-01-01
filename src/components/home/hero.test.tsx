import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  FEATURE_FLAGS: { allowSearchAllSchools: true },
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
