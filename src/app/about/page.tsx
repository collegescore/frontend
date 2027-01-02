import { Container, Typography } from "@mui/material";
import Section from "@/components/common/Section";
import AboutSection from "@/components/about/AboutSection";
import Paragraph from "@/components/common/Paragraph";
import CTASection from "@/components/common/CallToAction";
import TextLink from "@/components/common/TextLink";

export default function AboutPage() {
  return (
    <>
      <Section id="hero">
        <Container>
          <Typography variant="h1" textAlign="center">
            About CollegeAlly
          </Typography>
        </Container>
      </Section>

      <AboutSection id="mission" heading="Our Mission">
        <Paragraph>
          Succeeding in college is about more than rankings, tuition, or test
          scores. For many students, it&apos;s about feeling safe, supported,
          and included.
        </Paragraph>
        <Paragraph>
          Yet information about accessibility, disability support, safety,
          cultural climate, and inclusion is often hard to find–or filtered
          through institutional promises rather than students&apos; lived
          experience.
        </Paragraph>
        <Paragraph>CollegeAlly exists to change that.</Paragraph>
        <Paragraph>
          We are a student-powered platform where current and former disabled
          students share their experiences attending their college so that
          students and prospective students can make informed, confident
          decisions.
        </Paragraph>
        <Paragraph>
          Students are not defined by a single identity. CollegeAlly is
          intentionally intersectional, allowing students to share how
          overlapping identities–such as race, gender, sexuality, and
          socioeconomic background–shape their disability experiences.
        </Paragraph>
        <Paragraph sx={{ mb: 0 }}>As one student told us:</Paragraph>
        <Typography
          color="grayscale.main"
          component="blockquote"
          sx={{
            pl: 4,
            borderLeft: 0,
            borderColor: "grayscale.dark",
            fontStyle: "italic",
          }}
        >
          &quot; Even though the accessibility and academics were perfect, the
          cultural fit wasn&apos;t safe.&quot;
        </Typography>
        <Paragraph>
          Those distinctions matter, and students deserve tools that reflect
          them.
        </Paragraph>
      </AboutSection>

      <AboutSection id="difference" heading="What Makes Us Different?">
        <Paragraph>
          Most college search tools rely on schools describing themselves. While
          that information is important, it shouldn&apos;t be where the story
          ends.
        </Paragraph>
        <Paragraph sx={{ mb: 0 }}>
          CollegeAlly centers disabled student experiences.{" "}
        </Paragraph>
        <Typography
          color="grayscale.main"
          component="ul"
          sx={{ pl: 4, listStyleType: "disc" }}
        >
          <Typography component="li">
            We focus on accessibility, inclusion, and safety.
          </Typography>
          <Typography component="li">
            We recognize that students hold multiple, intersecting identities.
          </Typography>
          <Typography component="li">
            We pair numerical ratings with open, written reflections.
          </Typography>
          <Typography component="li">
            We collect a variety of information in one place that disabled
            students might need, rather than focusing only on one type of data.
          </Typography>
          <Typography component="li">
            Our reviews reflect how students already evaluate colleges: through
            stories, shared experiences, and word-of-mouth.
          </Typography>
        </Typography>
      </AboutSection>

      <AboutSection id="roots" heading="Our Roots">
        <Paragraph>
          CollegeAlly began as a capstone project at the University of
          Washington, shaped in collaboration with students and faculty with
          disabilities and accessibility advocates from the Center for Research
          and Education in Accessible Technology and Experiences (
          <TextLink href="https://create.uw.edu">CREATE.uw.edu</TextLink>
          ).
        </Paragraph>
        <Paragraph>
          Through that work, we learned how limited existing college search
          tools are when it comes to accessibility, inclusion, and lived
          experience–and how heavily students rely on word-of-mouth to fill
          those gaps.
        </Paragraph>
        <Paragraph>
          Today, CollegeAlly is an open-source project. Want to contribute?{" "}
          <TextLink href="https://github.com/collegescore/documentation">
            Join Us
          </TextLink>
          .
        </Paragraph>
      </AboutSection>
      <CTASection />
    </>
  );
}
