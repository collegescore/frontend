import { Box, Typography } from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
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

const OLD_AFTER_YEARS = 3;

/** Whether details from this date are old enough to warn people about */
export const isOld = (date?: string, now = new Date()) => {
  const limit = new Date(date ?? "");
  limit.setUTCFullYear(limit.getUTCFullYear() + OLD_AFTER_YEARS);
  return limit <= now; // False if there is no usable date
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

const CONTACT_LABELS = {
  dso_phone: "phone number",
  dso_email: "email address",
  dso_url: "website",
} as const;
type ContactField = keyof typeof CONTACT_LABELS;

/** The contact details shown that are from CeDaR and may be out of date */
export const oldContactFields = (
  info: AccessibilityInfo,
  source?: CedarSource,
): ContactField[] =>
  source && isOld(source.checked_at)
    ? (Object.keys(CONTACT_LABELS) as ContactField[]).filter(
        (key) => info[key] && source.fields.includes(key),
      )
    : [];

interface OldContactWarningProps {
  id: string;
  fields: ContactField[];
  checkedAt: string;
}

/** Warns, right beside old contact details, that they may not work. */
export function OldContactWarning({
  id,
  fields,
  checkedAt,
}: OldContactWarningProps) {
  const names = new Intl.ListFormat("en-US").format(
    fields.map((key) => CONTACT_LABELS[key]),
  );
  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 2.5 }}>
      <WarningAmberIcon aria-hidden="true" sx={{ color: "text.primary" }} />
      <Typography id={id} sx={{ color: "text.primary" }}>
        <strong>May be out of date:</strong> the {names} below{" "}
        {fields.length === 1 ? "was" : "were"} last checked in{" "}
        {formatMonth(checkedAt)}.
      </Typography>
    </Box>
  );
}

// Each of these has its own section, with its own source
const SHOWN_ELSEWHERE = new Set([
  "city_overview",
  "has_intellectual_disability_program",
]);

interface CedarSourceNoteProps {
  info: AccessibilityInfo;
  source: CedarSource;
}

/** Names the details that are from CeDaR, if other details are shown too. */
export function CedarSourceNote({ info, source }: CedarSourceNoteProps) {
  const shown = Object.entries(info)
    .filter(([key, value]) => !SHOWN_ELSEWHERE.has(key) && value)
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
