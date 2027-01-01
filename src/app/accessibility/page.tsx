import type { Metadata } from "next";
import TextLink from "@/components/common/TextLink";
import {
  LegalList,
  LegalPage,
  LegalSection,
  LegalText,
} from "@/components/legal/LegalPage";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Accessibility Statement - College Score",
  description:
    "College Score's accessibility commitment, WCAG 2.2 Level AA target, known limitations, and how to report an accessibility barrier.",
};

const contact = (
  <TextLink href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</TextLink>
);

export default function AccessibilityPage() {
  return (
    <LegalPage title="Accessibility Statement">
      <LegalText>
        College Score (<TextLink href={SITE.url}>collegescore.org</TextLink>) is
        an open-source project from{" "}
        <TextLink href="https://create.uw.edu">UW CREATE</TextLink> (the Center
        for Research and Education on Accessible Technology and Experiences). We
        are committed to making this website accessible to disabled students,
        families, educators, and contributors.
      </LegalText>
      <LegalSection id="standards" heading="Our accessibility goal">
        <LegalText>
          We aim to conform to the Web Content Accessibility Guidelines{" "}
          <TextLink href="https://www.w3.org/TR/WCAG22/">
            WCAG 2.2 Level AA
          </TextLink>
          . Our design and engineering practices prioritize:
        </LegalText>
        <LegalList
          items={[
            "Full keyboard navigation with visible focus indicators and no keyboard traps.",
            "Clear landmarks, heading structure, and accessible labels for screen readers.",
            "Color contrast that meets WCAG 2.2 AA minimums and never relies on color alone.",
            "Plain language, descriptive links, and explicit notices when links open in a new tab.",
            "Responsive layouts that reflow cleanly at 200% browser zoom and on small screens.",
          ]}
        />
      </LegalSection>
      <LegalSection id="limitations" heading="Known limitations">
        <LegalText>
          We work continuously to find and fix barriers, and we track open
          accessibility issues publicly on GitHub. Some current limitations
          include:
        </LegalText>
        <LegalList
          items={[
            "Third-party sign-in screens hosted by Google are outside our direct control.",
            "Older interface components are still being audited and expanded with automated and manual testing.",
          ]}
        />
      </LegalSection>
      <LegalSection id="feedback" heading="Report an accessibility barrier">
        <LegalText>
          If anything on College Score is difficult or impossible to use, please
          let us know. You can report a barrier in whichever way works best for
          you:
        </LegalText>
        <LegalList
          items={[
            <>
              <strong>By email:</strong> write to {contact} with the page URL,
              what you were trying to do, and what happened.
            </>,
            <>
              <strong>On GitHub:</strong> open an{" "}
              <TextLink href="https://github.com/collegescore/frontend/issues/new?template=accessibility.yml">
                Accessibility Issue Report
              </TextLink>{" "}
              in our public repository.
            </>,
          ]}
        />
        <LegalText>
          We aim to respond to accessibility feedback within 5 business days and
          prioritize fixes for barriers that prevent people from using core
          features.
        </LegalText>
      </LegalSection>
      <LegalSection id="open-source" heading="Open-source accessibility">
        <LegalText>
          Our repository follows the{" "}
          <TextLink href="https://github.com/open-source-accessibility">
            Open Source Accessibility Framework
          </TextLink>
          . You can read our contributor accessibility expectations in{" "}
          <TextLink href="https://github.com/collegescore/frontend/blob/main/ACCESSIBILITY.md">
            ACCESSIBILITY.md on GitHub
          </TextLink>
          .
        </LegalText>
      </LegalSection>
    </LegalPage>
  );
}
