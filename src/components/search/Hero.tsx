import Section from "../common/Section";
import { Container, Typography, Box } from "@mui/material";
import Subtitle from "../common/Subtitle";
import { UniversitySearch } from "../common/UniversitySearch";
import { College } from "@/types/college";

interface SearchHeroProps {
  onSearchSelect?: (college: College | null) => void;
  onSearch?: (text: string) => void;
}

const SearchHero = ({ onSearchSelect, onSearch }: SearchHeroProps) => {
  return (
    <Section id="title-section" sx={{ py: 0 }}>
      <Typography variant="h2" component="h1" sx={{ mb: 1 }}>
        Search Colleges
      </Typography>

      {/* Left align subtitle */}
      <Subtitle sx={{ mx: 0, mb: 2 }}>
        Find universities that support your unique identity and needs.
      </Subtitle>
      <UniversitySearch
        onSelect={onSearchSelect}
        onSearch={onSearch}
        margin={0}
      />
    </Section>
  );
};

export default SearchHero;
