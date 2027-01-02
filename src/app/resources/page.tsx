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
        <LegalText>
          <TextLink href="https://www.accessmap.app/">AccessMap</TextLink>{" "}
          provides slope-aware and step-free pedestrian routing in supported
          cities, and{" "}
          <TextLink href="https://projectsidewalk.org/">
            Project Sidewalk
          </TextLink>{" "}
          maps curb ramps, sidewalk obstacles, and surface issues.
        </LegalText>
      </LegalSection>

      <LegalSection
        id="community"
        heading="Disability culture, student groups, and studies"
      >
        <LegalText>
          <TextLink href="https://dcc.uic.edu/resources/list-of-dccs/">
            UIC&rsquo;s National List of Disability Cultural Centers
          </TextLink>{" "}
          tracks colleges with dedicated Disability Cultural Centers.
        </LegalText>
        <LegalText>
          <TextLink href="https://www.dreamcollegedisability.org/chapters-and-affiliates.html">
            DREAM&rsquo;s chapters and campus groups directory
          </TextLink>{" "}
          lists disabled student organizations, neurodiversity alliances, and
          advocacy clubs across U.S. campuses.
        </LegalText>
        <LegalText>
          <TextLink href="https://disstudies.org/">
            Society for Disability Studies
          </TextLink>{" "}
          maintains a directory of undergraduate and graduate Disability Studies
          programs.
        </LegalText>
      </LegalSection>

      <LegalSection id="legal" heading="Accessibility legal records">
        <LegalText>
          <TextLink href="https://nfb.org/">
            National Federation of the Blind
          </TextLink>{" "}
          publishes rulings, filings, and settlement agreements involving
          higher-education digital and material accessibility.
        </LegalText>
      </LegalSection>

      <LegalSection
        id="trans-safety"
        heading="Transgender and LGBTQ+ safety and campus policies"
      >
        <LegalText>
          <TextLink href="https://www.gennyb.com/">
            Genny Beemyn&rsquo;s Trans-Supportive Campus Policies
          </TextLink>{" "}
          tracks colleges with trans-inclusive nondiscrimination policies,
          chosen name and pronoun options, gender-inclusive housing, all-gender
          restrooms, and trans-inclusive student health insurance.
        </LegalText>
        <LegalText>
          <TextLink href="https://www.lgbtmap.org/equality-maps">
            Movement Advancement Project (MAP) Equality Maps
          </TextLink>{" "}
          tracks state-by-state gender identity and LGBTQ+ laws and protections.
        </LegalText>
        <LegalText>
          <TextLink href="https://www.erininthemorning.com/">
            Erin in the Morning&rsquo;s Anti-Trans Legislative Risk Assessment
            Map
          </TextLink>{" "}
          provides regularly updated state-by-state legislative risk ratings for
          transgender adults and youth.
        </LegalText>
      </LegalSection>
    </Container>
  );
}
