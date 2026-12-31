import { Box, Container, Typography } from "@mui/material";
import { SITE } from "@/config/site";

interface LegalPageProps {
  title: string;
  children: React.ReactNode;
}

/** Layout for the privacy policy and terms: one h1, then sections of plain text. */
export function LegalPage({ title, children }: LegalPageProps) {
  return (
    <Container component="article" maxWidth="md" sx={{ py: { xs: 5, md: 8 } }}>
      <Typography variant="h3" component="h1" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Typography color="text.secondary">
        Last updated: {SITE.legalUpdated}
      </Typography>
      {children}
    </Container>
  );
}

interface LegalSectionProps {
  id: string;
  heading: string;
  children: React.ReactNode;
}

export function LegalSection({ id, heading, children }: LegalSectionProps) {
  return (
    <Box component="section" aria-labelledby={id} sx={{ mt: 5 }}>
      <Typography
        id={id}
        variant="h5"
        component="h2"
        sx={{ fontWeight: 700, mb: 1.5 }}
      >
        {heading}
      </Typography>
      {children}
    </Box>
  );
}

export function LegalText({ children }: { children: React.ReactNode }) {
  return <Typography sx={{ mb: 2, lineHeight: 1.7 }}>{children}</Typography>;
}

export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <Box component="ul" sx={{ listStyleType: "disc", pl: 3, mt: 0, mb: 2 }}>
      {items.map((item, index) => (
        <Typography
          component="li"
          key={index}
          sx={{ mb: 0.75, lineHeight: 1.7 }}
        >
          {item}
        </Typography>
      ))}
    </Box>
  );
}
