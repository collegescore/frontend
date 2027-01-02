/**
 * AccessibilityInfoSection
 *
 * Displays accessibility information from CeDaR and NCES IPEDS in a compact,
 * chip-based layout with clear source & date attribution and latest-data-wins
 * deduplication.
 */

import {
  Box,
  Chip,
  Typography,
  Link,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import TextLink from "@/components/common/TextLink";
import { AccessibilityInfo, CedarSource } from "@/types/college";
import {
  CedarSourceNote,
  formatMonth,
  oldContactFields,
  OldContactWarning,
} from "./SourceNote";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LinkIcon from "@mui/icons-material/Link";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

const CHIP_SX = {
  height: "auto",
  "& .MuiChip-label": {
    whiteSpace: "normal",
    py: 0.5,
  },
} as const;

interface AccessibilityInfoSectionProps {
  info?: AccessibilityInfo;
  cedarSource?: CedarSource;
  collegeUpdatedAt?: string;
  brandColor?: string;
  collegeName?: string;
  collegeSlug?: string;
  /** True when DisabilityCommunitySection already shows detailed DCC info */
  hasDccDetails?: boolean;
  /** True when DisabilityCommunitySection already shows detailed SDS Disability Studies info */
  hasSdsDetails?: boolean;
  /** True when IdProgramSection already shows detailed ID program info */
  hasIdProgramDetails?: boolean;
}

function AccordionSourceCaption({
  cedarSource,
  collegeUpdatedAt,
  fields,
}: {
  cedarSource?: CedarSource;
  collegeUpdatedAt?: string;
  fields: string[];
}) {
  const collegeTime = collegeUpdatedAt ? Date.parse(collegeUpdatedAt) : 0;
  const cedarTime = cedarSource?.checked_at
    ? Date.parse(cedarSource.checked_at)
    : 0;
  const isFromCedar = Boolean(
    cedarSource && fields.some((f) => cedarSource.fields.includes(f)),
  );

  if (collegeUpdatedAt && collegeTime >= cedarTime) {
    return (
      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        sx={{ mt: 1.5 }}
      >
        Source: College update ({formatMonth(collegeUpdatedAt)}).
      </Typography>
    );
  }

  if (cedarSource && isFromCedar) {
    return (
      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        sx={{ mt: 1.5 }}
      >
        Source:{" "}
        {cedarSource.url ? (
          <TextLink href={cedarSource.url}>CeDaR</TextLink>
        ) : (
          "CeDaR"
        )}{" "}
        (last checked {formatMonth(cedarSource.checked_at)}).
      </Typography>
    );
  }

  return null;
}

export default function AccessibilityInfoSection({
  info,
  cedarSource,
  collegeUpdatedAt,
  brandColor,
  collegeName,
  collegeSlug,
  hasDccDetails = false,
  hasSdsDetails = false,
  hasIdProgramDetails = false,
}: AccessibilityInfoSectionProps) {
  if (!info) {
    return null;
  }

  const specializedProgramsList: string[] = Array.isArray(
    info.specialized_programs,
  )
    ? info.specialized_programs.map((p) => String(p).trim()).filter(Boolean)
    : [];

  const disabilityServicesList: string[] = Array.isArray(
    info.disability_services,
  )
    ? info.disability_services.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const detailText = [...specializedProgramsList, ...disabilityServicesList]
    .join(" ")
    .toLowerCase();

  // Only add boolean summary labels when not already covered by a detailed CeDaR item
  const programItems = [
    info.has_disability_cultural_center &&
      !hasDccDetails &&
      "Disability Cultural Center",
    info.has_deaf_culture_center && "Deaf Culture Center",
    info.has_disability_studies_program &&
      !hasSdsDetails &&
      "Disability Studies Program",
    info.has_asl_program && "American Sign Language (ASL) Program",
    info.has_deaf_studies_program && "Deaf Studies Courses / Program",
    info.has_braille_courses && "Braille Courses",
    info.has_autism_program &&
      !detailText.includes("autism") &&
      "Autism Programs / Courses",
    info.has_deaf_hoh_program &&
      !detailText.includes("deaf") &&
      "Deaf / Hard of Hearing Programs",
    info.has_intellectual_disability_program &&
      !hasIdProgramDetails &&
      !detailText.includes("intellectual disabilit") &&
      "Intellectual Disability Programs",
    info.has_ld_adhd_program &&
      !detailText.includes("learning disabilit") &&
      !detailText.includes("adhd") &&
      "Learning Disability / ADHD Programs",
    info.has_disability_coaching &&
      !detailText.includes("coaching") &&
      "Disability Coaching Services",
    info.has_disability_tutoring &&
      !detailText.includes("tutoring") &&
      "Disability-Specific Tutoring",
    info.has_disability_testing &&
      !detailText.includes("testing to provide documentation") &&
      "Diagnostic / Documentation Testing",
  ].filter(Boolean) as string[];

  const combinedProgramsAndServices = Array.from(
    new Set([
      ...programItems,
      ...specializedProgramsList,
      ...disabilityServicesList,
    ]),
  );

  const accommodationsList: string[] = Array.isArray(
    info.accommodations_provided,
  )
    ? info.accommodations_provided.map((a) => String(a).trim()).filter(Boolean)
    : typeof info.accommodations_provided === "string"
      ? (info.accommodations_provided as string)
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean)
      : [];

  const counselingItems: string[] = info.counseling_services
    ? info.counseling_services
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const hasContact = Boolean(info.dso_phone || info.dso_email || info.dso_url);
  const ipeds = info.ipeds_ic;
  const hasDisabledEnrollment = Boolean(ipeds?.disabled_undergrad_label);
  const hasVisibleContent =
    hasContact ||
    hasDisabledEnrollment ||
    combinedProgramsAndServices.length > 0 ||
    accommodationsList.length > 0 ||
    Boolean(info.campus_accessibility_notes) ||
    counselingItems.length > 0 ||
    Boolean(info.health_services);

  if (!hasVisibleContent) {
    return null;
  }

  const accentColor = brandColor || "#1976D2";
  const oldContacts = oldContactFields(info, cedarSource);
  // Read with each old link, for people who move from link to link
  const warningFor = (field: (typeof oldContacts)[number]) =>
    oldContacts.includes(field) ? "old-contact-warning" : undefined;

  return (
    <Box component="section" sx={{ py: 2.5 }}>
      <Typography
        variant="h4"
        component="h2"
        sx={{
          fontWeight: 700,
          mb: 1.5,
          fontSize: { xs: "1.5rem", md: "1.75rem" },
          color: "text.primary",
        }}
      >
        Accessibility & Support
      </Typography>

      {collegeUpdatedAt && (
        <Typography variant="body2" sx={{ mb: 1.5, color: "text.secondary" }}>
          Updated by the college in{" "}
          <strong>{formatMonth(collegeUpdatedAt)}</strong>.
        </Typography>
      )}

      {/* Disability Services Office - Compact horizontal row */}
      {(info.dso_phone || info.dso_email || info.dso_url) && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2,
            bgcolor: `${accentColor}08`,
            borderLeft: `4px solid ${accentColor}`,
            borderRadius: 1,
          }}
        >
          <Typography
            variant="subtitle2"
            component="h3"
            sx={{
              fontWeight: 700,
              mb: 1,
              color: "text.primary",
              fontSize: "0.95rem",
            }}
          >
            Contact Disability Services
          </Typography>
          {cedarSource && oldContacts.length > 0 && (
            <OldContactWarning
              id="old-contact-warning"
              fields={oldContacts}
              checkedAt={cedarSource.checked_at}
            />
          )}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              columnGap: 3,
              rowGap: 1,
            }}
          >
            {info.dso_phone && (
              <Box
                sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
              >
                <PhoneIcon
                  aria-hidden="true"
                  sx={{ color: accentColor, fontSize: "1.1rem", flexShrink: 0 }}
                />
                <Link
                  href={`tel:${info.dso_phone}`}
                  aria-describedby={warningFor("dso_phone")}
                  sx={{
                    textDecoration: "underline",
                    fontWeight: 500,
                    color: "primary.main",
                    fontSize: "0.9375rem",
                  }}
                >
                  {info.dso_phone}
                </Link>
              </Box>
            )}
            {info.dso_email && (
              <Box
                sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
              >
                <EmailIcon
                  aria-hidden="true"
                  sx={{ color: accentColor, fontSize: "1.1rem", flexShrink: 0 }}
                />
                <Link
                  href={`mailto:${info.dso_email}`}
                  aria-describedby={warningFor("dso_email")}
                  sx={{
                    textDecoration: "underline",
                    fontWeight: 500,
                    color: "primary.main",
                    fontSize: "0.9375rem",
                  }}
                >
                  {info.dso_email}
                </Link>
              </Box>
            )}
            {info.dso_url && (
              <Box
                sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
              >
                <LinkIcon
                  aria-hidden="true"
                  sx={{ color: accentColor, fontSize: "1.1rem", flexShrink: 0 }}
                />
                <Link
                  href={info.dso_url}
                  aria-describedby={warningFor("dso_url")}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    textDecoration: "underline",
                    fontWeight: 500,
                    color: "primary.main",
                    fontSize: "0.9375rem",
                  }}
                >
                  Disability Services Office
                  <Box component="span" className="sr-only">
                    {" "}
                    (opens in a new tab)
                  </Box>
                </Link>
              </Box>
            )}
          </Box>
          {cedarSource && (
            <Box sx={{ mt: 1, "& p": { mb: 0, fontSize: "0.8125rem" } }}>
              <CedarSourceNote
                info={info}
                source={cedarSource}
                collegeName={collegeName}
                collegeSlug={collegeSlug}
              />
            </Box>
          )}
        </Paper>
      )}
      {!hasContact && cedarSource && (
        <CedarSourceNote
          info={info}
          source={cedarSource}
          collegeName={collegeName}
          collegeSlug={collegeSlug}
        />
      )}

      {/* IPEDS Registered Disabled Undergraduates - Compact */}
      {hasDisabledEnrollment && (
        <Paper
          variant="outlined"
          sx={{
            p: 1.75,
            mb: 2,
            borderRadius: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "baseline",
              columnGap: 1,
              rowGap: 0.25,
              mb: 0.5,
            }}
          >
            <Typography
              variant="subtitle2"
              component="h3"
              sx={{ fontWeight: 700, color: "text.primary" }}
            >
              Registered Disabled Undergraduates:
            </Typography>
            <Typography
              variant="subtitle1"
              component="span"
              sx={{ fontWeight: 700, color: "text.primary" }}
            >
              {ipeds?.disabled_undergrad_label}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              (formally registered with Disability Services; actual disabled
              enrollment is typically higher)
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" display="block">
            Source:{" "}
            <TextLink href="https://nces.ed.gov/ipeds/use-the-data">
              NCES IPEDS
            </TextLink>
            {ipeds?.year ? ` (${ipeds.year})` : ""}.
          </Typography>
        </Paper>
      )}

      {/* Note when detailed CeDaR accommodations/services haven't been reported */}
      {combinedProgramsAndServices.length === 0 &&
        accommodationsList.length === 0 &&
        counselingItems.length === 0 &&
        !info.campus_accessibility_notes && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Detailed accommodations and disability support services have not
            been reported for this school yet. Contact the Disability Services
            Office directly
            {collegeSlug ? (
              <>
                {" "}
                or{" "}
                <TextLink href={`/colleges/${collegeSlug}/edit`}>
                  submit an update
                </TextLink>
              </>
            ) : null}
            .
          </Typography>
        )}

      {/* Collapsible Sections */}
      {/* Accessibility Programs & Services */}
      {combinedProgramsAndServices.length > 0 && (
        <Accordion
          sx={{
            mb: 1.5,
            "&:before": { display: "none" },
            border: "1px solid #E0E0E0",
            borderRadius: 1,
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon aria-hidden="true" />}
            sx={{
              backgroundColor: "#F8F9FA",
              "&:hover": { backgroundColor: "#F0F1F3" },
              py: 1,
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "0.95rem",
              }}
            >
              Accessibility Programs &amp; Services
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 1.75, pb: 1.75 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
              {combinedProgramsAndServices.map((label) => (
                <Chip
                  key={label}
                  label={label}
                  size="small"
                  variant="outlined"
                  sx={CHIP_SX}
                />
              ))}
            </Box>
            <AccordionSourceCaption
              cedarSource={cedarSource}
              collegeUpdatedAt={collegeUpdatedAt}
              fields={[
                "specialized_programs",
                "disability_services",
                "has_disability_cultural_center",
                "has_deaf_culture_center",
                "has_disability_studies_program",
                "has_asl_program",
                "has_deaf_studies_program",
                "has_braille_courses",
                "has_autism_program",
                "has_deaf_hoh_program",
                "has_intellectual_disability_program",
                "has_ld_adhd_program",
                "has_disability_coaching",
                "has_disability_tutoring",
                "has_disability_testing",
              ]}
            />
          </AccordionDetails>
        </Accordion>
      )}

      {/* Accommodations */}
      {accommodationsList.length > 0 && (
        <Accordion
          sx={{
            mb: 1.5,
            "&:before": { display: "none" },
            border: "1px solid #E0E0E0",
            borderRadius: 1,
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon aria-hidden="true" />}
            sx={{
              backgroundColor: "#F8F9FA",
              "&:hover": { backgroundColor: "#F0F1F3" },
              py: 1,
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "0.95rem",
              }}
            >
              Available Accommodations
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 1.75, pb: 1.75 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
              {accommodationsList.map((accommodation, idx) => (
                <Chip
                  key={`${accommodation}-${idx}`}
                  label={accommodation}
                  size="small"
                  variant="outlined"
                  sx={CHIP_SX}
                />
              ))}
            </Box>
            <AccordionSourceCaption
              cedarSource={cedarSource}
              collegeUpdatedAt={collegeUpdatedAt}
              fields={["accommodations_provided"]}
            />
          </AccordionDetails>
        </Accordion>
      )}

      {/* Campus Accessibility */}
      {info.campus_accessibility_notes && (
        <Accordion
          sx={{
            mb: 1.5,
            "&:before": { display: "none" },
            border: "1px solid #E0E0E0",
            borderRadius: 1,
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon aria-hidden="true" />}
            sx={{
              backgroundColor: "#F8F9FA",
              "&:hover": { backgroundColor: "#F0F1F3" },
              py: 1,
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "0.95rem",
              }}
            >
              Campus Accessibility
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 1.75, pb: 1.75 }}>
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                lineHeight: 1.6,
                fontSize: "0.9375rem",
              }}
            >
              {info.campus_accessibility_notes}
            </Typography>
            <AccordionSourceCaption
              cedarSource={cedarSource}
              collegeUpdatedAt={collegeUpdatedAt}
              fields={["campus_accessibility_notes"]}
            />
          </AccordionDetails>
        </Accordion>
      )}

      {/* Health & Support Services */}
      {(counselingItems.length > 0 || info.health_services) && (
        <Accordion
          sx={{
            "&:before": { display: "none" },
            border: "1px solid #E0E0E0",
            borderRadius: 1,
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon aria-hidden="true" />}
            sx={{
              backgroundColor: "#F8F9FA",
              "&:hover": { backgroundColor: "#F0F1F3" },
              py: 1,
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "0.95rem",
              }}
            >
              Health &amp; Support Services
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 1.75, pb: 1.75 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {counselingItems.length > 0 && (
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 600,
                      display: "block",
                      mb: 0.75,
                      fontSize: "0.8125rem",
                      textTransform: "uppercase",
                      letterSpacing: 0.3,
                    }}
                  >
                    Counseling Services
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                    {counselingItems.map((item) => (
                      <Chip
                        key={item}
                        label={item}
                        size="small"
                        variant="outlined"
                        sx={CHIP_SX}
                      />
                    ))}
                  </Box>
                </Box>
              )}
              {info.health_services && (
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 600,
                      display: "block",
                      mb: 0.75,
                      fontSize: "0.8125rem",
                      textTransform: "uppercase",
                      letterSpacing: 0.3,
                    }}
                  >
                    Health Services
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.primary",
                      fontSize: "0.9375rem",
                      lineHeight: 1.6,
                    }}
                  >
                    {info.health_services}
                  </Typography>
                </Box>
              )}
            </Box>
            <AccordionSourceCaption
              cedarSource={cedarSource}
              collegeUpdatedAt={collegeUpdatedAt}
              fields={["counseling_services", "health_services"]}
            />
          </AccordionDetails>
        </Accordion>
      )}
    </Box>
  );
}
