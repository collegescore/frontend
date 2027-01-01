import Section from "../common/Section";
import { Container, Typography, Box } from "@mui/material";
import SiteSearch from "../common/SiteSearch";
import Subtitle from "../common/Subtitle";

const HeroSection = () => {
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
        <SiteSearch width="80%" />
      </Container>
    </Section>
  );
};

export default HeroSection;
