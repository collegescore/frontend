import { Typography } from "@mui/material";
import TextLink from "@/components/common/TextLink";
import { AccessibilityInfo, CedarSource } from "@/types/college";

const LABELS: Record<string, string> = {
  dso_phone: "disability office phone",
  dso_email: "disability office email",
  dso_url: "disability office website",
  has_disability_studies_program: "disability studies program",
  has_asl_program: "ASL program",
  accommodations_provided: "accommodations",
  campus_accessibility_notes: "campus accessibility",
  counseling_services: "counseling services",
};

/** "January 2019", or nothing if there is no usable date */
export const formatMonth = (date?: string) => {
  const parsed = new Date(date ?? "");
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

interface SourceNoteProps {
  /** What the information is, e.g. "This information" */
  what?: string;
  name: string;
  url?: string;
  checkedAt?: string;
  children?: React.ReactNode;
}

/** Says where information came from, and how old it is. */
export default function SourceNote({
  what = "This information",
  name,
  url,
  checkedAt,
  children,
}: SourceNoteProps) {
  const date = formatMonth(checkedAt);
  if (!date) return null;
  return (
    <Typography sx={{ mb: 3, color: "text.primary" }}>
      {what} is from {url ? <TextLink href={url}>{name}</TextLink> : name} and
      was <strong>last checked in {date}</strong>.{children}
    </Typography>
  );
}

interface CedarSourceNoteProps {
  info: AccessibilityInfo;
  source: CedarSource;
}

/** Names the details that are from CeDaR, if other details are shown too. */
export function CedarSourceNote({ info, source }: CedarSourceNoteProps) {
  const shown = Object.entries(info)
    .filter(([key, value]) => key !== "city_overview" && value)
    .map(([key]) => key);
  const fromCedar = shown.filter((key) => source.fields.includes(key));
  if (fromCedar.length === 0) return null;

  const names = new Intl.ListFormat("en-US").format(
    fromCedar.map((key) => LABELS[key] ?? key.replaceAll("_", " ")),
  );
  return (
    <SourceNote
      what={
        fromCedar.length === shown.length
          ? "This information"
          : `Some of this information (${names})`
      }
      name="CeDaR"
      url={source.url}
      checkedAt={source.checked_at}
    >
      {" "}
      It may have changed, so please confirm it with the college.
    </SourceNote>
  );
}
