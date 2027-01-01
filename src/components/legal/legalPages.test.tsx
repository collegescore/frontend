import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AccessibilityPage, {
  metadata as accessibilityMetadata,
} from "@/app/accessibility/page";
import PrivacyPage, { metadata as privacyMetadata } from "@/app/privacy/page";
import TermsPage, { metadata as termsMetadata } from "@/app/terms/page";
import Footer from "@/components/layout/footer";
import { SITE } from "@/config/site";
import { axeViolations } from "@/test/axe";

describe.each([
  [
    "Accessibility Statement",
    AccessibilityPage,
    accessibilityMetadata,
    "UW CREATE",
  ],
  ["Privacy Policy", PrivacyPage, privacyMetadata, "UW CREATE"],
  ["Terms of Use", TermsPage, termsMetadata, "University of Washington"],
])("%s", (title, Page, metadata, organization) => {
  it("names the app, site, organization, contact, and date", () => {
    const { container } = render(<Page />);
    for (const fact of [
      SITE.name,
      "collegescore.org",
      organization,
      SITE.contactEmail,
      `Last updated: ${SITE.legalUpdated}`,
    ]) {
      expect(container.textContent).toContain(fact);
    }
    expect(metadata.title).toBe(`${title} - College Score`);
  });

  it("has one h1, with only h2 headings under it", () => {
    render(<Page />);
    const levels = screen.getAllByRole("heading").map((h) => h.tagName);
    expect(levels[0]).toBe("H1");
    expect(new Set(levels.slice(1))).toEqual(new Set(["H2"]));
  });

  it("says when a link opens in a new tab", () => {
    render(<Page />);
    for (const link of screen.getAllByRole("link")) {
      const isNewTab = link.getAttribute("target") === "_blank";
      expect(!!link.textContent?.includes("(opens in a new tab)")).toBe(
        isNewTab,
      );
    }
  });

  it("has no axe violations", async () => {
    const { container } = render(<Page />);
    expect(await axeViolations(container)).toEqual([]);
  });
});

it("has everything Google requires about Google user data", () => {
  render(<PrivacyPage />);
  const section = screen.getByRole("region", { name: "Google user data" });
  const text = section.textContent!.replace(/\s+/g, " ");
  for (const part of [
    "openid, email, and profile",
    "What we access",
    "How we use it",
    "Who we share it with",
    "We never sell it",
    "How we protect it",
    "How long we keep it",
    "How to delete it",
    "including the Limited Use requirements.",
  ]) {
    expect(text).toContain(part);
  }
  const href = (name: RegExp) =>
    within(section).getByRole("link", { name }).getAttribute("href");
  expect(href(/User Data Policy/)).toBe(
    "https://developers.google.com/terms/api-services-user-data-policy",
  );
  expect(href(/permissions page/)).toBe(
    "https://myaccount.google.com/permissions",
  );
});

it("links to accessibility and legal pages from the footer", async () => {
  const { container } = render(<Footer />);
  const href = (name: string) =>
    screen.getByRole("link", { name }).getAttribute("href");
  expect(href("Accessibility")).toBe("/accessibility");
  expect(href("Privacy")).toBe("/privacy");
  expect(href("Terms")).toBe("/terms");
  expect(href("More about our sources")).toBe("/resources");
  expect(await axeViolations(container)).toEqual([]);
});
