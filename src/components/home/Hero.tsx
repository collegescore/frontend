import Section from "../common/Section";
import { Container, Typography, Box } from "@mui/material";
import { UniversitySearch } from "../common/UniversitySearch";
import Subtitle from "../common/Subtitle";
import { useRouter } from "next/navigation";
import { FEATURE_FLAGS } from "@/config/flag";
import { useCollegeSearch } from "@/lib/useCollegeSearch";

const HeroSection = () => {
  const router = useRouter();
  const search = useCollegeSearch((text) =>
    router.push(`/search?${new URLSearchParams({ q: text })}`),
  );

  return (
    <Section id="hero-section">
      <Container
        sx={{
          color: "black",
          textAlign: "center",
        }}
      >
        <Typography
          variant="h1"
          component="h1"
          sx={{
            fontWeight: 800,
            mb: 2,
            fontSize: { xs: "2.25rem", sm: "3rem", md: "3.75rem" },
            lineHeight: 1.2,
          }}
        >
          Find{" "}
          <Box component="span" sx={{ color: "primary.main" }}>
            YOUR
          </Box>{" "}
          Fit
        </Typography>
        <Subtitle>
          20% of College Students are disabled, but 100% of schools fail to
          disclose up-to-date accessibility data. College Score is working to
          change that.
        </Subtitle>
        <UniversitySearch
          onSelect={(college) => {
            if (college) router.push(`/colleges/${college.slug}`);
          }}
          onSearch={FEATURE_FLAGS.isSearchEnabled ? search : undefined}
          width="80%"
        />
      </Container>
    </Section>
  );
};

export default HeroSection;
