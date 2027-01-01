import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import SaveButton from "@/components/common/SaveButton";
import { axeViolations } from "@/test/axe";
import SavedPage from "./page";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
  session: null as { user: { id: string } } | null,
}));
vi.mock("@/lib/api", () => ({
  getSavedColleges: mocks.get,
  setCollegeSaved: mocks.set,
}));
vi.mock("@/lib/supabaseClient", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (
        listener: (event: string, session: typeof mocks.session) => void,
      ) => {
        setTimeout(() => listener("INITIAL_SESSION", mocks.session), 0);
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
  },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn() }) }));

const college = (slug: string) => ({
  slug,
  name: slug.toUpperCase(),
  city: "Town",
  state: "WA",
});

beforeEach(() => {
  mocks.session = { user: { id: "me" } };
  mocks.get.mockReset().mockResolvedValue([]);
  mocks.set.mockReset().mockResolvedValue(undefined);
  sessionStorage.clear();
});

it("asks people to sign in first, then brings them back", async () => {
  mocks.session = null;
  window.history.replaceState(null, "", "/search?state=WA");
  const { container } = render(<SaveButton college={college("a")} />);
  const link = await screen.findByRole("link", { name: /Save A \(sign in/ });
  expect(link.getAttribute("href")).toBe("/login");
  link.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(link);
  expect(sessionStorage.getItem("returnPathAfterSignIn")).toBe(
    "/search?state=WA",
  );
  expect(mocks.get).not.toHaveBeenCalled();
  expect(await axeViolations(container)).toEqual([]);
});

it("saves and removes, and asks for the list once for many buttons", async () => {
  render(
    <>
      <SaveButton college={college("a")} />
      <SaveButton college={college("b")} />
    </>,
  );
  const save = screen.getByRole("button", { name: "Save A" });
  await vi.waitFor(() => expect(save).toHaveProperty("disabled", false));
  expect(mocks.get).toHaveBeenCalledTimes(1);
  await act(async () => fireEvent.click(save));
  expect(mocks.set).toHaveBeenLastCalledWith("a", true);
  expect(screen.getByRole("alert").textContent).toContain("A is saved.");
  expect(save.textContent).toBe("Saved");
  expect(screen.getByRole("button", { name: "Save B" })).toBeTruthy();
  await act(async () => fireEvent.click(save));
  expect(mocks.set).toHaveBeenLastCalledWith("a", false);
  expect(save.textContent).toBe("Save");
});

it("says so when saving fails", async () => {
  mocks.set.mockRejectedValue(new Error("Remove one first."));
  render(<SaveButton college={college("a")} />);
  const save = screen.getByRole("button", { name: "Save A" });
  await vi.waitFor(() => expect(save).toHaveProperty("disabled", false));
  await act(async () => fireEvent.click(save));
  expect(screen.getByRole("alert").textContent).toContain("Remove one first.");
  expect(save.textContent).toBe("Save");
});

it("lists, compares and removes saved colleges", async () => {
  mocks.get.mockResolvedValue(["a", "b", "c", "d"].map(college));
  const { container } = render(<SavedPage />);
  expect(
    (await screen.findByRole("link", { name: "A" })).getAttribute("href"),
  ).toBe("/colleges/a");
  expect(await axeViolations(container)).toEqual([]);
  for (const name of ["A", "B", "C"])
    fireEvent.click(screen.getByRole("checkbox", { name: `Compare ${name}` }));
  expect(screen.getByRole("checkbox", { name: "Compare D" })).toHaveProperty(
    "disabled",
    true,
  );
  await act(async () =>
    fireEvent.click(screen.getByRole("button", { name: "Remove A" })),
  );
  expect(document.activeElement).toBe(
    screen.getByRole("heading", { level: 1 }),
  );
  expect(
    screen
      .getByRole("link", { name: "Compare 2 colleges" })
      .getAttribute("href"),
  ).toBe("/compare?colleges=b,c");
});

it("asks signed-out people to sign in, and keeps the list private", async () => {
  mocks.session = null;
  render(<SavedPage />);
  expect(await screen.findByText(/Only you can see/)).toBeTruthy();
});
