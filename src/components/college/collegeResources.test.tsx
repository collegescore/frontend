import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import CollegeCard from "@/components/common/CollegeCard";
import { axeViolations } from "@/test/axe";
import type { College } from "@/types/college";
import {
  DisabilityCommunitySection,
  IdProgramSection,
  LegalCasesSection,
} from "./CollegeResources";

vi.mock("@/lib/supabaseClient", () => ({
  supabase: {
    auth: {
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
    },
  },
}));
vi.mock("@/config/flag", () => ({ FEATURE_FLAGS: { isCedarLinked: true } }));

const ihea = {
  checked_at: "2025-10-01T12:00:00+00:00",
  url: "https://example.edu/up",
  program: "UP Program",
  status: "accredited" as const,
};
const ctp = {
  checked_at: "2025-07-09T12:00:00+00:00",
  url: "https://studentaid.gov/",
};
const href = (name: RegExp) =>
  screen.getByRole("link", { name }).getAttribute("href");

it("says what each list says, and when", async () => {
  const { container } = render(<IdProgramSection sources={{ ihea, ctp }} />);
  expect(container.textContent).toMatch(
    /UP Program.* is accredited by the .*, as of October 2025\./,
  );
  expect(container.textContent).toContain(
    "approved for federal student aid, as of July 2025.",
  );
  expect(href(/UP Program/)).toBe(ihea.url);
  expect(href(/federal aid/)).toBe(ctp.url);
  expect(await axeViolations(container)).toEqual([]);
});

it("does not call a candidate accredited", () => {
  const { container } = render(
    <IdProgramSection sources={{ ihea: { ...ihea, status: "candidate" } }} />,
  );
  expect(container.textContent).toContain("is working toward accreditation by");
  expect(container.textContent).not.toContain("is accredited");
  expect(container.textContent).not.toContain("federal student aid");
});

it("says nothing about colleges that are on no list", () => {
  const { container } = render(<IdProgramSection sources={{}} />);
  expect(container.textContent).toBe("");
});

it("names Think College's programs, and links to it as the source", async () => {
  const program = {
    name: "InclusiveU",
    url: "https://thinkcollege.net/programs/inclusiveu",
    website: "https://example.edu/inclusiveu",
    housing: true,
    financial_aid: false,
    campuses: [] as { slug: string; name: string }[],
  };
  const other = { ...program, name: "On Campus", url: "https://x.y/2" };
  const { container } = render(
    <IdProgramSection
      sources={{
        thinkcollege: {
          checked_at: "2027-01-01T12:00:00+00:00",
          url: "https://thinkcollege.net/college-search",
          programs: [program, { ...other, website: null, housing: false }],
        },
      }}
    />,
  );
  expect(href(/^InclusiveU/)).toBe(program.website);
  expect(href(/For more info, see InclusiveU on Think College/)).toBe(
    program.url,
  );
  expect(href(/program directory/)).toContain("thinkcollege.net");
  expect(container.textContent).toContain("as of January 2027.");
  expect(container.textContent?.match(/Offers housing/g)).toHaveLength(1);
  expect(container.textContent).not.toContain("federal student aid");
  expect(await axeViolations(container)).toEqual([]);
});

it("says which campus a program is at", async () => {
  const program = {
    name: "UMatter",
    url: "https://thinkcollege.net/programs/umatter",
    website: null,
    housing: true,
    financial_aid: false,
    campuses: [
      { slug: "a-north", name: "A - North" },
      { slug: "a-south", name: "A - South" },
    ],
  };
  const { container } = render(
    <IdProgramSection
      sources={{
        thinkcollege: {
          checked_at: "2027-01-01T12:00:00+00:00",
          url: "https://thinkcollege.net/college-search",
          programs: [program],
        },
      }}
    />,
  );
  expect(container.textContent).toContain(
    "UMatter. At A - North and A - South. Offers housing.",
  );
  expect(href(/^A - South/)).toBe("/colleges/a-south");
  expect(await axeViolations(container)).toEqual([]);
});

it("uses the saved CeDaR address on the college's card", () => {
  const college: College = {
    id: 1,
    slug: "a",
    name: "A",
    city: "B",
    state: "WA",
  };
  const cedar_url = "https://www.cedardatabase.org/institution/a-0";
  const { rerender } = render(
    <CollegeCard variant="hero" college={{ ...college, cedar_url }} />,
  );
  expect(href(/CeDaR/)).toBe(cedar_url);
  rerender(<CollegeCard variant="hero" college={college} />);
  expect(screen.queryByRole("link", { name: /CeDaR/ })).toBeNull();
});

it("renders DCC, DREAM, and SDS community details with no axe violations", async () => {
  const { container } = render(
    <DisabilityCommunitySection
      sources={{
        dcc: {
          checked_at: "2027-01-01T12:00:00+00:00",
          url: "https://dcc.uic.edu/resources/list-of-dccs/",
          name: "D Center",
          website: "https://example.edu/dcenter",
          established_year: 2013,
        },
        dream: {
          checked_at: "2027-01-01T12:00:00+00:00",
          url: "https://www.dreamcollegedisability.org/chapters-and-affiliates.html",
          groups: [
            {
              name: "Disabled Student Union",
              kind: "chapter",
              url: "https://example.edu/dsu",
            },
          ],
        },
        sds: {
          checked_at: "2027-01-01T12:00:00+00:00",
          url: "https://disstudies.org/",
          programs: [
            {
              name: "Disability Studies BA",
              level: "undergraduate",
              focus: "critical",
              url: "https://example.edu/ds",
            },
          ],
        },
      }}
    />,
  );
  expect(container.textContent).toContain("Disability Cultural Center");
  expect(container.textContent).toContain(
    "D Center (opens in a new tab) (established 2013)",
  );
  expect(container.textContent).toContain(
    "Disabled Student Union (opens in a new tab) — DREAM chapter",
  );
  expect(container.textContent).toContain(
    "Disability Studies BA (opens in a new tab) — Undergraduate, Critical Disability Studies",
  );
  expect(await axeViolations(container)).toEqual([]);
});

it("renders NFB legal cases with balanced context and no axe violations", async () => {
  const { container } = render(
    <LegalCasesSection
      sources={{
        nfb_cases: {
          checked_at: "2027-01-01T12:00:00+00:00",
          url: "https://nfb.org/",
          cases: [
            {
              year: 2020,
              status: "settled",
              topic: "Accessible course materials",
              summary: "Settlement to overhaul alternative format policies.",
              url: "https://nfb.org/case-example",
            },
          ],
        },
      }}
    />,
  );
  expect(container.textContent).toContain(
    "Accessibility Legal Cases & Settlements",
  );
  expect(container.textContent).toContain(
    "2020 — Accessible course materials (Settled):",
  );
  expect(href(/Read NFB case details/)).toBe("https://nfb.org/case-example");
  expect(await axeViolations(container)).toEqual([]);
});
