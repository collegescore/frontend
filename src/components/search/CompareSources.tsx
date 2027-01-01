import { Box, Typography } from "@mui/material";
import { formatMonth, isOld } from "@/components/college/SourceNote";
import TextLink from "@/components/common/TextLink";
import type { CollegeSources } from "@/types/college";
import type { CompareCollege } from "./CompareData";

const SOURCES: {
  key: keyof CollegeSources;
  /** What came from it, and how to introduce its date */
  text: React.ReactNode;
  /** Whether the table can show anything from this source for a college */
  isUsed: (college: CompareCollege) => boolean;
  note?: string;
}[] = [
  {
    key: "scorecard",
    text: "Campus facts and student demographics are from the U.S. Department of Education's College Scorecard, downloaded in",
    isUsed: (c) =>
      [
        c.school_type,
        c.ownership,
        c.total_enrollment,
        c.undergraduate_enrollment,
        c.campus_demographics,
        c.first_generation_pct,
        c.completion_rate,
      ].some((value) => value !== null),
    note: "The figures describe earlier years.",
  },
  {
    key: "census",
    text: "City demographics are from the U.S. Census Bureau, downloaded in",
    isUsed: (c) => c.city_demographics !== null,
    note: "The figures describe earlier years.",
  },
  {
    key: "cedar",
    text: "Disability services and accommodations from CeDaR were last checked in",
    isUsed: (c) =>
      (c.sources?.cedar?.fields ?? []).some(
        (field) =>
          (field === "accommodations_provided" && c.accommodations !== null) ||
          (field.startsWith("dso_") && c.has_disability_services !== null),
      ),
  },
  {
    key: "thinkcollege",
    text: (
      <>
        Programs for students with intellectual disabilities are from{" "}
        <TextLink href="https://thinkcollege.net/college-search">
          Think College
        </TextLink>
        , last checked in
      </>
    ),
    isUsed: (c) => c.id_programs !== null,
  },
  {
    key: "college",
    text: "Disability services and accommodations provided by the college were last updated in",
    isUsed: (c) =>
      Boolean(c.sources?.college) &&
      (c.accommodations !== null || c.has_disability_services !== null),
  },
];

/** "January 2019", or "January 2019 (A); December 2026 (B and C)" if they differ */
function describeDates(colleges: CompareCollege[], key: keyof CollegeSources) {
  const names = new Map<string, string[]>();
  for (const college of colleges) {
    const month =
      formatMonth(college.sources?.[key]?.checked_at) || "an unknown month";
    names.set(month, [...(names.get(month) ?? []), college.name]);
  }
  if (names.size === 1) return [...names.keys()][0];
  const list = new Intl.ListFormat("en-US");
  return [...names]
    .map(([month, group]) => `${month} (${list.format(group)})`)
    .join("; ");
}

/** Says where the comparison's information came from, and how old it is. */
export default function CompareSources({
  colleges,
}: {
  colleges: CompareCollege[];
}) {
  const used = SOURCES.map((source) => ({
    ...source,
    // Sources are missing until a college's details load
    colleges: colleges.filter((c) => c.sources && source.isUsed(c)),
  })).filter((source) => source.colleges.length > 0);
  if (used.length === 0) return null;

  return (
    <Box component="section" aria-labelledby="compare-sources" sx={{ mt: 3 }}>
      <Typography
        id="compare-sources"
        component="h2"
        sx={{ fontWeight: 700, fontSize: "1.1rem", mb: 1 }}
      >
        Sources and dates
      </Typography>
      <Box
        component="ul"
        sx={{ m: 0, pl: 3, listStyle: "disc", color: "text.primary" }}
      >
        {used.map(({ key, text, note, colleges: from }) => (
          <Typography key={key} component="li" sx={{ mb: 0.5 }}>
            {text} <strong>{describeDates(from, key)}</strong>.
            {note && ` ${note}`}
            {from.some((c) => isOld(c.sources?.[key]?.checked_at)) &&
              " Older details may have changed, so please confirm them with the college."}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}
