import { COLLEGE_SECTIONS } from "@/lib/viewChoices";
import React from "react";
import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import type { IdentitySummary } from "@/types/college";

interface IdentitySummarySectionProps {
  summary?: IdentitySummary | null;
  minGroupSize?: number;
}

export default function IdentitySummarySection({
  summary,
  minGroupSize = 10,
}: IdentitySummarySectionProps) {
  if (!summary) return null;

  const items: string[] = [];

  if (summary.disabled) {
    items.push(`${summary.disabled} reviewers identify as disabled`);
  }
  if (summary.used_a11y_services) {
    items.push(
      `${summary.used_a11y_services} reviewers used accessibility services`,
    );
  }
  if (summary.lgbtq) {
    items.push(`${summary.lgbtq} reviewers identify as LGBTQ+`);
  }
  if (summary.first_generation) {
    items.push(`${summary.first_generation} first-generation college students`);
  }
  if (summary.disability_categories) {
    Object.entries(summary.disability_categories).forEach(([cat, count]) => {
      items.push(`${count} reviewers: ${cat}`);
    });
  }
  if (summary.age_categories) {
    Object.entries(summary.age_categories).forEach(([bucket, count]) => {
      items.push(`${count} reviewers aged ${bucket}`);
    });
  }
  if (summary.race_ethnicity) {
    Object.entries(summary.race_ethnicity).forEach(([group, count]) => {
      items.push(`${count} reviewers identify as ${group}`);
    });
  }

  if (items.length === 0) return null;

  return (
    <Card
      component="section"
      aria-labelledby="reviewer-community-heading"
      variant="outlined"
      sx={{ my: 3, borderRadius: 2 }}
    >
      <CardContent>
        <Stack spacing={1.5}>
          <Box>
            <Typography
              id="reviewer-community-heading"
              data-section={COLLEGE_SECTIONS.reviewers}
              variant="h5"
              component="h2"
              sx={{ fontWeight: 700, mb: 0.5 }}
            >
              Reviewer Community Summary
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Anonymous college-level totals from reviewers who opted in. Groups
              are only shown once at least {minGroupSize} reviewers share that
              identity, and identity answers are never shown on individual
              reviews.
            </Typography>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {items.map((label) => (
              <Chip
                key={label}
                label={label}
                variant="outlined"
                sx={{ fontWeight: 500 }}
              />
            ))}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
