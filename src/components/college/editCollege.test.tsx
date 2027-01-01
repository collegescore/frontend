import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import CollegeUpdates from "@/components/admin/CollegeUpdates";
import { axeViolations } from "@/test/axe";
import AccessibilityInfoSection from "./AccessibilityInfoSection";
import EditCollege from "./EditCollege";

const { auth } = vi.hoisted(() => ({
  auth: { getSession: vi.fn(), onAuthStateChange: vi.fn(), signOut: vi.fn() },
}));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { auth } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn() }) }));

const fetchMock = vi.fn();
let replies: Record<string, unknown>;
const sent = () =>
  fetchMock.mock.calls
    .filter(([, options]) => options?.method === "POST")
    .map(([url, options]) => [
      new URL(url).pathname,
      options.body && JSON.parse(options.body),
    ]);

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(async (url: string, options?: RequestInit) => {
    const { pathname } = new URL(url);
    const body = replies[`${options?.method ?? "GET"} ${pathname}`];
    if (typeof body === "number") {
      return new Response(body === 204 ? null : "{}", { status: body });
    }
    return Response.json(body);
  });
  auth.getSession.mockResolvedValue({
    data: { session: { access_token: "token" } },
    error: null,
  });
  auth.onAuthStateChange.mockImplementation((listener) => {
    listener("INITIAL_SESSION");
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
});

const college = {
  slug: "a-&-b",
  name: "A & B College",
  accessibility_info: {
    dso_phone: "1",
    has_asl_program: true,
    accommodations_provided: ["Scribes", "CART"],
    city_overview: {},
  },
};
const path = "/v0/colleges/a-%26-b";

it("lets someone ask for access", async () => {
  replies = {
    [`GET ${path}/access`]: { status: "none" },
    [`GET ${path}`]: college,
    [`POST ${path}/access`]: { status: "pending" },
  };
  const { container } = render(<EditCollege slug="a-&-b" />);
  fireEvent.change(await screen.findByLabelText(/Your role/), {
    target: { value: "Director" },
  });
  expect(await axeViolations(container)).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: "Ask for access" }));
  expect((await screen.findByRole("alert")).textContent).toContain(
    "We have your request",
  );
  expect(sent()).toEqual([[`${path}/access`, { role: "Director", note: "" }]]);
});

it("lets approved staff change what is shown", async () => {
  replies = {
    [`GET ${path}/access`]: { status: "approved" },
    [`GET ${path}`]: college,
    [`POST ${path}/updates`]: 204,
  };
  const { container } = render(<EditCollege slug="a-&-b" />);
  const list = await screen.findByLabelText<HTMLTextAreaElement>(
    "Accommodations you provide",
  );
  expect(list.value).toBe("Scribes\nCART");
  expect(await axeViolations(container)).toEqual([]);
  fireEvent.change(list, { target: { value: "Scribes\n\n Notes \n" } });
  fireEvent.change(screen.getByLabelText("Disability office phone"), {
    target: { value: "" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save and publish" }));
  expect((await screen.findByRole("alert")).textContent).toContain("Saved.");
  const [[url, body]] = sent();
  expect(url).toBe(`${path}/updates`);
  expect(body).toMatchObject({
    dso_phone: "",
    has_asl_program: true,
    accommodations_provided: ["Scribes", "Notes"],
  });
  expect(body).not.toHaveProperty("city_overview");
});

it("keeps what someone typed when saving fails", async () => {
  replies = {
    [`GET ${path}/access`]: { status: "approved" },
    [`GET ${path}`]: college,
    [`POST ${path}/updates`]: 422,
  };
  render(<EditCollege slug="a-&-b" />);
  const phone = await screen.findByLabelText<HTMLInputElement>(
    "Disability office phone",
  );
  fireEvent.change(phone, { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "Save and publish" }));
  expect((await screen.findByRole("alert")).textContent).toContain(
    "not in the right format",
  );
  expect(phone.value).toBe("2");
});

it("lets administrators approve people and undo updates", async () => {
  replies = {
    "GET /v0/admin/college-access": [
      {
        id: "r1",
        college_slug: "example",
        email: "staff@example.edu",
        role: "Director",
        status: "pending",
        created_at: "2027-01-01T00:00:00Z",
      },
    ],
    "GET /v0/admin/college-updates": [2, 1].map((id) => ({
      id,
      college_slug: "example",
      created_at: "2027-01-01T00:00:00Z",
      data: {
        dso_phone: `555-010${id}`,
        dso_email: null,
        has_asl_program: false,
      },
      is_latest: id === 2,
      updated_by: "staff@example.edu",
      undoes: id === 2 ? 1 : null,
    })),
    "POST /v0/admin/college-access/r1": 204,
    "POST /v0/admin/college-updates/2/undo": 204,
  };
  const { container } = render(<CollegeUpdates />);
  expect(await screen.findByText(/555-0102/)).toBeTruthy();
  expect(screen.getByText(/An administrator undid/)).toBeTruthy();
  expect(screen.getByText("By staff@example.edu")).toBeTruthy();
  expect(screen.getAllByText(/ASL\) program: No/)).toHaveLength(2);
  expect(await axeViolations(container)).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: /^Approve staff@/ }));
  await waitFor(() => expect(sent()).toHaveLength(1));
  // Only the update that is shown now can be undone
  fireEvent.click(await screen.findByRole("button", { name: /^Undo/ }));
  await waitFor(() =>
    expect(sent()).toEqual([
      ["/v0/admin/college-access/r1", { approve: true }],
      ["/v0/admin/college-updates/2/undo", undefined],
    ]),
  );
});

it("says when the college provided the information", () => {
  const { container } = render(
    <AccessibilityInfoSection
      info={{ dso_phone: "1" }}
      collegeUpdatedAt="2027-01-01T12:00:00Z"
    />,
  );
  expect(container.textContent).toContain(
    "provided by the college and last updated in January 2027",
  );
});
