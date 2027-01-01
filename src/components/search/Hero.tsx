import Section from "../common/Section";
import { Box, Typography } from "@mui/material";
import Subtitle from "../common/Subtitle";
import SiteSearch from "../common/SiteSearch";

const SearchHero = () => {
  return (
    <Section id="title-section" sx={{ py: 0 }}>
      <Typography variant="h2" component="h1" sx={{ mb: 1 }}>
        Search Colleges
      </Typography>

      {/* Left align subtitle */}
      <Subtitle sx={{ mx: 0, mb: { xs: 2, lg: 0 } }}>
        Find universities that support your unique identity and needs.
      </Subtitle>
      {/* Wide screens have the search box in the header */}
      <Box sx={{ display: { lg: "none" } }}>
        <SiteSearch margin={0} />
      </Box>
    </Section>
  );
};

export default SearchHero;
