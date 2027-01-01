import type { Metadata } from "next";
import TextLink from "@/components/common/TextLink";
import {
  LegalList,
  LegalPage,
  LegalSection,
  LegalText,
} from "@/components/legal/LegalPage";
import PrivacyPublicDetails from "@/components/legal/PrivacyPublicDetails";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy - College Score",
  description:
    "What College Score collects, what appears publicly, how Google sign-in data is used, and how to delete your data.",
};

const contact = (
  <TextLink href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</TextLink>
);

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <LegalText>
        College Score (<TextLink href={SITE.url}>collegescore.org</TextLink>) is
        a website where people can learn about and review colleges regarding
        their accessibility, safety, and inclusivity. It is an open-source
        project that began at{" "}
        <TextLink href="https://create.uw.edu">UW CREATE</TextLink>. This policy
        explains what data we collect. If you have questions, email {contact}.
      </LegalText>
      <LegalSection id="what-we-keep" heading="What we keep">
        <LegalText>
          You can search for colleges and read reviews without an account. We
          keep information about you only when you choose to share it:
        </LegalText>
        <LegalList
          items={[
            <>
              <strong>Your account:</strong> includes your email address, and
              when you signed up and last signed in. If you use a password, it
              is stored only in a scrambled format. If you use Google, we keep
              the details listed under &ldquo;Google user data&rdquo; below.
            </>,
            <>
              <strong>Your reviews:</strong> the college, your relationship to
              it, your ratings, and anything else you choose to add. That can
              include the years you attended or worked there, topics, a written
              experience, and optional answers about your age, race or
              ethnicity, first-generation status, use of accessibility services,
              disability, and LGBTQ+ identity.
            </>,
            <>
              <strong>Colleges you save:</strong> which colleges you save, and
              when. Nobody else can see your list on this site. Remove a college
              at any time on your <TextLink href="/saved">Saved</TextLink> page.
            </>,
            <>
              <strong>Your requests to update a college:</strong> if you work at
              a college and ask to update its information, your role, your email
              address, and any note you add. We also keep every update you make
              and which account made it. If you delete your account, the updates
              stay without a link to you.
            </>,
            <>
              <strong>Our mailing list:</strong> your email address, if you ask
              for updates. This list is separate from accounts.
            </>,
          ]}
        />
        <LegalText>
          Each review is stored with the ID of the account that wrote it, so
          that we can prevent spam and find your reviews if you ask us to delete
          them. This means reviews are not anonymous to the people who run
          College Score, even though we do not show the public who wrote them.
        </LegalText>
        <LegalText>
          Your browser also stores two things for us: your sign-in, so that you
          stay signed in, and a note that you have closed our welcome message.
          During Google sign-in, it briefly remembers which page to return you
          to. We do not use advertising or analytics trackers.
        </LegalText>
      </LegalSection>
      <LegalSection id="public" heading="What other people can see">
        <LegalText>
          We never show your name, email address, or account ID with a review.
          When you submit a review, you choose whether it is{" "}
          <strong>public</strong> (shown on the school page and counted in
          averages) or <strong>aggregate scores only</strong> (counted in
          averages, never shown as an individual review). To protect reviewers
          from being singled out:
        </LegalText>
        <PrivacyPublicDetails />
        <LegalText>
          A combination of details can sometimes identify someone, especially at
          a small college. Every question about your identity is optional, so
          please skip any you do not want to share, and leave names and other
          identifying details out of what you write.
        </LegalText>
      </LegalSection>
      <LegalSection id="google-user-data" heading="Google user data">
        <LegalText>
          You can choose to sign in with Google. This section covers the
          information we receive from Google when you do.
        </LegalText>
        <LegalList
          items={[
            <>
              <strong>What we access:</strong> only your basic Google profile,
              through the permissions named openid, email, and profile. That is
              your email address and name, along with the Google account ID and
              the link to your profile picture that Google includes with them.
              We cannot see your Gmail, contacts, calendar, files, or anything
              else in your Google account.
            </>,
            <>
              <strong>How we use it:</strong> only to support College Score
              features, by creating your account and recognizing you when you
              come back. We do not use your name or picture for anything else.
              We do not use Google user data for advertising, for research, or
              to train artificial intelligence.
            </>,
            <>
              <strong>Who we share it with:</strong> only the services that run
              College Score, which are listed under &ldquo;Who else handles your
              information&rdquo;. We never sell it.
            </>,
            <>
              <strong>How we protect it:</strong> it is encrypted while it
              travels between your browser and our services, it is kept in a
              database that the public cannot read, and we never receive your
              Google password.
            </>,
            <>
              <strong>How long we keep it:</strong> until your account is
              deleted.
            </>,
            <>
              <strong>How to delete it:</strong> email {contact} and ask us to
              delete your account. You can also stop College Score from using
              your Google account on{" "}
              <TextLink href="https://myaccount.google.com/permissions">
                Google&rsquo;s permissions page
              </TextLink>
              . That stops future sign-ins, but does not delete what we already
              have, so please email us as well.
            </>,
          ]}
        />
        <LegalText>
          College Score&rsquo;s use and transfer to any other app of information
          received from Google APIs will adhere to the{" "}
          <TextLink href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </TextLink>
          , including the Limited Use requirements.
        </LegalText>
      </LegalSection>
      <LegalSection id="who-else" heading="Who else handles your information">
        <LegalText>
          We use these companies to run College Score. They handle your
          information only to provide their service to us:
        </LegalText>
        <LegalList
          items={[
            <>
              <strong>Supabase</strong> stores our database and runs sign-in.
            </>,
            <>
              <strong>Vercel</strong> hosts the website and the service behind
              it. Like most web hosts, it processes technical details of each
              visit, such as your IP address and browser type.
            </>,
            <>
              <strong>Google</strong> confirms who you are, if you choose to
              sign in with Google.
            </>,
          ]}
        />
        <LegalText>
          We do not send your information to any artificial intelligence
          service.
        </LegalText>
      </LegalSection>
      <LegalSection id="research" heading="Research">
        <LegalText>
          We may use combined results from many reviews in research about
          accessibility and inclusion at colleges. We do not release names,
          email addresses, or account details. Combining data lowers the chance
          that someone could be identified, but cannot remove it completely.
        </LegalText>
      </LegalSection>
      <LegalSection id="your-choices" heading="Your choices">
        <LegalList
          items={[
            "Read reviews without signing in.",
            "Sign in with an email address and password instead of Google.",
            'Skip any optional question in a review, or choose "Aggregate scores only" so your individual review is never displayed.',
            <>
              Change a review&rsquo;s sharing preference (between public,
              aggregate scores only, or hidden/withdrawn), change identity
              display consent, or permanently delete a review at any time on
              your <TextLink href="/my-reviews">My Reviews</TextLink> page.
            </>,
            <>
              Ask for a copy of your information, or ask us to correct it, by
              emailing {contact}.
            </>,
            <>
              Delete your account by emailing {contact} from the address you
              signed up with. We will delete your account, your Google details,
              your saved colleges, and all your reviews. Combined results that
              have already been published may still reflect them.
            </>,
            <>Leave the mailing list at any time by emailing {contact}.</>,
          ]}
        />
      </LegalSection>
      <LegalSection id="changes" heading="Changes to this policy">
        <LegalText>
          When we change this policy, we will update this page and the date at
          the top.
        </LegalText>
      </LegalSection>
      <LegalSection id="contact" heading="Contact">
        <LegalText>
          Email {contact} with any question or request about your privacy. See
          also our <TextLink href="/terms">terms of use</TextLink>.
        </LegalText>
      </LegalSection>
    </LegalPage>
  );
}
