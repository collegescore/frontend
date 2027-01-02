import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Header from "@/components/layout/header";
import { axeViolations } from "@/test/axe";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";

const { auth } = vi.hoisted(() => ({
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    signOut: vi.fn(),
    updateUser: vi.fn(),
  },
}));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { auth } }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
}));

let tellPage: (event: string, session: unknown) => void;

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/reset-password");
  auth.onAuthStateChange.mockImplementation((listener) => {
    tellPage = listener;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  auth.getSession.mockResolvedValue({ data: { session: { user: {} } } });
});

const accountButton = () => screen.queryByRole("button", { name: "Account" });
const signOut = () => {
  fireEvent.click(accountButton()!);
  fireEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
};

it("shows the account menu only to people who are signed in", async () => {
  auth.signOut.mockImplementation(async () => {
    tellPage("SIGNED_OUT", null);
    return { error: null };
  });
  render(<Header />);
  expect(accountButton()).toBeNull();
  act(() => tellPage("INITIAL_SESSION", {}));
  signOut();
  expect(await screen.findByText("You are signed out.")).toBeTruthy();
  expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  expect(accountButton()).toBeNull();
});

it("says when signing out failed", async () => {
  vi.spyOn(console, "error").mockImplementationOnce(() => {});
  auth.signOut.mockResolvedValue({ error: { message: "offline" } });
  render(<Header />);
  act(() => tellPage("INITIAL_SESSION", {}));
  signOut();
  expect(await screen.findByText(/could not be signed out/)).toBeTruthy();
  expect(accountButton()).toBeTruthy();
});

it("emails a link for choosing a new password", async () => {
  auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  const { container } = render(<ForgotPassword />);
  fireEvent.change(screen.getByLabelText(/Email Address/), {
    target: { value: "student@example.edu" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Email me a link" }));
  expect((await screen.findByRole("alert")).textContent).toContain(
    "If that address has an account",
  );
  expect(auth.resetPasswordForEmail).toHaveBeenCalledWith(
    "student@example.edu",
    { redirectTo: `${window.location.origin}/reset-password` },
  );
  expect(await axeViolations(container)).toEqual([]);
});

it("saves a new password", async () => {
  auth.updateUser
    .mockResolvedValueOnce({ error: { message: "Password is too short" } })
    .mockResolvedValueOnce({ error: null });
  const { container } = render(<ResetPassword />);
  fireEvent.change(await screen.findByLabelText(/New password/), {
    target: { value: "a-new-password" },
  });
  expect(await axeViolations(container)).toEqual([]);
  const save = () =>
    fireEvent.click(screen.getByRole("button", { name: "Save password" }));
  save();
  expect(await screen.findByText("Password is too short")).toBeTruthy();
  save();
  expect(await screen.findByText(/Your new password is saved/)).toBeTruthy();
  expect(auth.updateUser).toHaveBeenCalledWith({ password: "a-new-password" });
});

it("explains a link that has expired, even to someone signed in", async () => {
  window.history.replaceState(null, "", "/reset-password#error=access_denied");
  render(<ResetPassword />);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "This link has expired",
  );
});
