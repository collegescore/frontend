import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import ReviewApproval from "./ReviewApproval";
import { axeViolations } from "@/test/axe";

const { auth } = vi.hoisted(() => ({
  auth: { getSession: vi.fn(), onAuthStateChange: vi.fn(), signOut: vi.fn() },
}));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { auth } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn() }) }));

const review = {
  id: "r1",
  college_slug: "example-college",
  created_at: "2026-12-31T12:00:00Z",
  relationship: "Student",
  answers: [
    { answer: "experience", texts: ["Ramps are good."], shown: false },
    { answer: "identity", texts: ["One", "Two"], shown: false },
  ],
};
const fetchMock = vi.fn();
let tellPage: (event: string) => void;
const reply = (status: number, body: unknown) =>
  new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
  auth.getSession.mockResolvedValue({
    data: { session: { access_token: "token" } },
    error: null,
  });
  auth.onAuthStateChange.mockImplementation((listener) => {
    tellPage = listener;
    listener("INITIAL_SESSION");
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
});

it("publishes only the answers that are checked", async () => {
  fetchMock
    .mockResolvedValueOnce(reply(200, [review]))
    .mockResolvedValueOnce(reply(204, null));
  const { container } = render(<ReviewApproval />);
  expect(await screen.findByText("Ramps are good.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Reject review" })).toBeTruthy();
  expect(await axeViolations(container)).toEqual([]);

  fireEvent.click(screen.getByLabelText("Publish: Their experience"));
  // A reason is needed for the answer that stays hidden
  const save = screen.getByRole("button", { name: "Publish 1 of 2" });
  fireEvent.click(save);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByLabelText("Other"));
  fireEvent.click(save);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fireEvent.change(screen.getByLabelText(/What is the reason/), {
    target: { value: "Names a student" },
  });
  expect(await axeViolations(container)).toEqual([]);
  fireEvent.click(save);
  expect(await screen.findByText("No reviews are waiting.")).toBeTruthy();
  const [url, options] = fetchMock.mock.calls[1];
  expect(url).toContain("/v0/admin/reviews/r1");
  expect(JSON.parse(options.body)).toEqual({
    show: ["experience"],
    reason: "other",
    note: "Names a student",
  });
  expect(options.headers.Authorization).toBe("Bearer token");
  expect(document.activeElement?.tagName).toBe("H1");
});

it("keeps the review when saving fails", async () => {
  fetchMock
    .mockResolvedValueOnce(reply(200, [review]))
    .mockResolvedValueOnce(reply(500, { detail: "no" }));
  render(<ReviewApproval />);
  fireEvent.click(await screen.findByLabelText("It is a test"));
  fireEvent.click(screen.getByRole("button", { name: "Reject review" }));
  expect((await screen.findByRole("alert")).textContent).toContain(
    "This was not saved",
  );
  expect(screen.getByText("Ramps are good.")).toBeTruthy();
});

it("turns away people who are not administrators", async () => {
  fetchMock.mockResolvedValueOnce(
    reply(403, { detail: "Administrators only" }),
  );
  render(<ReviewApproval />);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "only for College Score administrators",
  );
});

it("asks people to sign in, then loads the reviews", async () => {
  auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
  render(<ReviewApproval />);
  await waitFor(() =>
    expect(screen.getByRole("button", { name: /Google/ })).toBeTruthy(),
  );
  expect(fetchMock).not.toHaveBeenCalled();

  auth.getSession.mockResolvedValue({
    data: { session: { access_token: "token" } },
    error: null,
  });
  fetchMock.mockResolvedValueOnce(reply(200, [review]));
  act(() => tellPage("SIGNED_IN"));
  expect(await screen.findByText("Ramps are good.")).toBeTruthy();
  // Reopening the tab must not reload the page and lose unsaved choices
  act(() => tellPage("SIGNED_IN"));
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
