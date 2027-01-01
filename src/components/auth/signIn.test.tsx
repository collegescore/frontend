import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import LoginView from "./LoginView";
import SignInPanel from "./SignInPanel";
import { axeViolations } from "@/test/axe";

const { auth, router } = vi.hoisted(() => ({
  auth: {
    signInWithOAuth: vi.fn(),
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
  },
  router: { back: vi.fn(), replace: vi.fn() },
}));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { auth } }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const googleButton = () =>
  screen.getByRole<HTMLButtonElement>("button", {
    name: "Continue with Google",
  });

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/review/uw-seattle");
  auth.signInWithOAuth.mockResolvedValue({ error: null });
  auth.getSession.mockResolvedValue({ data: { session: null } });
  auth.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  });
});

it("starts Google sign-in with a plain return address", async () => {
  render(<SignInPanel title="Sign in" />);
  fireEvent.click(googleButton());
  await waitFor(() =>
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/login` },
    }),
  );
  expect(googleButton().disabled).toBe(true);
});

it.each([
  ["returned", () => Promise.resolve({ error: new Error("not enabled") })],
  ["thrown", () => Promise.reject(new Error("offline"))],
])("shows a %s error and frees the button", async (_kind, response) => {
  vi.spyOn(console, "error").mockImplementationOnce(() => {});
  auth.signInWithOAuth.mockImplementation(response);
  render(<SignInPanel title="Sign in" />);
  fireEvent.click(googleButton());
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Google sign-in could not start",
  );
  expect(googleButton().disabled).toBe(false);
});

it("frees the button when someone goes back from Google", async () => {
  render(<SignInPanel title="Sign in" />);
  fireEvent.click(googleButton());
  await waitFor(() => expect(googleButton().disabled).toBe(true));
  const event = new Event("pageshow");
  Object.defineProperty(event, "persisted", { value: true });
  act(() => void window.dispatchEvent(event));
  expect(googleButton().disabled).toBe(false);
});

it("still signs in, and creates accounts, with an email", async () => {
  auth.signInWithPassword.mockResolvedValue({
    error: { message: "Invalid login credentials" },
  });
  auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
  render(<SignInPanel title="Sign in" />);
  const person = { email: "student@example.edu", password: "a-password" };
  fireEvent.change(screen.getByLabelText(/Email Address/), {
    target: { value: person.email },
  });
  fireEvent.change(screen.getByLabelText(/Password/), {
    target: { value: person.password },
  });
  fireEvent.click(screen.getByRole("button", { name: "Continue with Email" }));
  // With "Confirm email" on, there is no session until the link is opened
  expect((await screen.findByRole("alert")).textContent).toContain(
    "check your email for a link",
  );
  expect(auth.signUp).toHaveBeenCalledWith({
    ...person,
    options: { emailRedirectTo: `${window.location.origin}/login` },
  });
});

it("links to the terms and privacy policy, and has no axe violations", async () => {
  const { container } = render(
    <SignInPanel title="Sign in" initialError="Something went wrong" />,
  );
  const link = (name: string) =>
    screen.getByRole("link", { name }).getAttribute("href");
  expect(link("terms of use")).toBe("/terms");
  expect(link("privacy policy")).toBe("/privacy");
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(await axeViolations(container)).toEqual([]);
});

it("returns people to the page they came from after Google", async () => {
  const { unmount } = render(<SignInPanel title="Sign in" />);
  fireEvent.click(googleButton());
  await waitFor(() => expect(auth.signInWithOAuth).toHaveBeenCalled());
  unmount();

  window.history.replaceState(null, "", "/login");
  auth.getSession.mockResolvedValue({ data: { session: { user: {} } } });
  render(<LoginView />);
  await waitFor(() =>
    expect(router.replace).toHaveBeenCalledWith("/review/uw-seattle"),
  );
  expect(router.replace).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button")).toBeNull();
});

it.each(["#", "?"])(
  "explains a sign-in that failed at Google (%s)",
  async (mark) => {
    window.history.replaceState(
      null,
      "",
      `/login${mark}error=access_denied&error_description=Call+555-0100`,
    );
    render(<LoginView />);
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Google sign-in did not finish");
    expect(alert.textContent).not.toContain("555-0100");
    expect(window.location.href).toBe(`${window.location.origin}/login`);
  },
);
