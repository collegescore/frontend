import type { Metadata } from "next";
import { Container, Typography } from "@mui/material";
import TextLink from "@/components/common/TextLink";
import { LegalSection, LegalText } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Resources - College Score",
  description:
    "Other sites that help disabled students find college programs, services, and financial aid.",
};

export default function ResourcesPage() {
  return (
    <Container component="article" maxWidth="md" sx={{ py: { xs: 5, md: 8 } }}>
      <Typography variant="h3" component="h1" sx={{ mb: 2 }}>
        Resources
      </Typography>
      <LegalText>
        These sites can help you choose a college. Other organizations run them.
        No list is complete, so a college that is missing from one may still
        have what you need. Please confirm details with the college.
      </LegalText>

      <LegalSection id="autism" heading="Autism support programs">
        <LegalText>
          <TextLink href="https://can.softr.app/">
            College Autism Network&rsquo;s program search
          </TextLink>{" "}
          lists college programs that support autistic students.
        </LegalText>
      </LegalSection>

      <LegalSection
        id="intellectual-disability"
        heading="Programs for students with intellectual disabilities"
      >
        <LegalText>
          <TextLink href="https://thinkcollege.net/college-search">
            Think College&rsquo;s program search
          </TextLink>{" "}
          lists programs across the country, with details such as length, cost,
          and housing. Our college pages use some of its information.
        </LegalText>
        <LegalText>
          <TextLink href="https://studentaid.gov/understand-aid/eligibility/requirements/intellectual-disabilities">
            Federal Student Aid
          </TextLink>{" "}
          explains grants and work-study for students with intellectual
          disabilities, and lists the approved programs.
        </LegalText>
        <LegalText>
          <TextLink href="https://www.iheacouncil.org/">
            Inclusive Higher Education Accreditation Council
          </TextLink>{" "}
          lists the programs that meet its standards. Accreditation is new, so
          most programs don&rsquo;t have it yet.
        </LegalText>
      </LegalSection>

      <LegalSection
        id="services"
        heading="Disability services and campus access"
      >
        <LegalText>
          <TextLink href="https://www.cedardatabase.org/">CeDaR</TextLink> has
          colleges&rsquo; own answers about their disability services,
          accommodations, and campus access. Many answers are from 2019.
        </LegalText>
      </LegalSection>
    </Container>
  );
}
