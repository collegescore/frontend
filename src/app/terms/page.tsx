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
  title: "Terms of Use - College Score",
  description:
    "The rules for using College Score and writing reviews, and what you can expect from us.",
};

const contact = (
  <TextLink href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</TextLink>
);

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use">
      <LegalText>
        These terms cover your use of College Score (
        <TextLink href={SITE.url}>collegescore.org</TextLink>), a website where
        people review colleges on accessibility, safety, and inclusivity. It is
        an open-source project that began at the University of Washington. By
        using College Score, you agree to these terms.
      </LegalText>

      <LegalSection id="account" heading="Your account">
        <LegalText>
          Anyone can read College Score. You need an account to write a review,
          and you can create one with Google or with an email address and
          password. Please use your own email address, keep your password
          private, and tell us if you think someone else has used your account.
        </LegalText>
      </LegalSection>

      <LegalSection id="reviews" heading="Writing reviews">
        <LegalText>When you write a review, please:</LegalText>
        <LegalList
          items={[
            "Describe your own honest experience of a college you know.",
            "Use respectful language. Harassment, hate speech, and personal attacks are not allowed.",
            "Leave out names and details that could identify you or anyone else.",
            "Do not post spam, advertising, or anything you have no right to share.",
          ]}
        />
        <LegalText>
          Reviews are public. Ratings and answers you select can appear right
          away. What you write in your own words is read by a person first, and
          we may decide not to publish it. We may also remove reviews that break
          these rules.
        </LegalText>
      </LegalSection>

      <LegalSection id="your-content" heading="What you write is yours">
        <LegalText>
          You keep ownership of your reviews. By submitting one, you allow
          College Score to store it, show it on the site, include it in college
          averages, and use it in combined results for research. If you ask us
          to delete your account, we will delete your reviews too. Our{" "}
          <TextLink href="/privacy">privacy policy</TextLink> explains what
          other people can see.
        </LegalText>
      </LegalSection>

      <LegalSection id="fair-use" heading="Using the site fairly">
        <LegalText>
          Please do not try to break into College Score, overload it, get around
          its security, or work out who wrote a review.
        </LegalText>
      </LegalSection>

      <LegalSection id="information" heading="About the information here">
        <LegalText>
          Reviews are the opinions of the people who wrote them, not of College
          Score, the University of Washington, or the colleges reviewed. College
          details come from other sources and may be incomplete or out of date.
          Check with a college directly before making a decision, especially
          about disability accommodations. Nothing here is legal, medical, or
          professional advice.
        </LegalText>
        <LegalText>
          We work to keep College Score accurate and available, but we provide
          it as it is and cannot promise that it will always be correct or
          online.
        </LegalText>
      </LegalSection>

      <LegalSection id="ending" heading="Ending your use">
        <LegalText>
          You can stop using College Score at any time, and can delete your
          account by emailing {contact}. We may close accounts that break these
          terms.
        </LegalText>
      </LegalSection>

      <LegalSection id="changes" heading="Changes to these terms">
        <LegalText>
          When we change these terms, we will update this page and the date at
          the top.
        </LegalText>
      </LegalSection>

      <LegalSection id="contact" heading="Contact">
        <LegalText>
          Email {contact} with any question about these terms.
        </LegalText>
      </LegalSection>
    </LegalPage>
  );
}
