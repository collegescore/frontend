import { Fragment } from "react";
import { Box, Typography } from "@mui/material";
import TextLink from "@/components/common/TextLink";
import type { CollegeSources, IdProgram } from "@/types/college";
import { formatMonth } from "./SourceNote";

const headingSx = { fontWeight: 700, mb: 1.5 };

/** What Think College says a program offers, in words */
export const programOffers = (program: IdProgram) =>
  [
    program.housing && "Offers housing",
    program.financial_aid && "Offers federal student aid",
  ].filter((offer) => offer !== false);

/**
 * What other organizations say about this college's program for students with
 * intellectual disabilities. Colleges on no list get nothing, not "no program":
 * the lists leave out many programs.
 */
export function IdProgramSection({ sources }: { sources?: CollegeSources }) {
  const { ctp, ihea, thinkcollege } = sources ?? {};
  if (!ctp && !ihea && !thinkcollege) return null;

  return (
    <Box
      component="section"
      aria-labelledby="id-program-heading"
      sx={{ my: 4, "& p": { mb: 1, color: "text.primary" } }}
    >
      <Typography
        id="id-program-heading"
        variant="h5"
        component="h2"
        sx={headingSx}
      >
        Programs for Students with Intellectual Disabilities
      </Typography>
      {thinkcollege && (
        <>
          <Box component="ul" sx={{ m: 0, mb: 1, pl: 3, listStyle: "disc" }}>
            {thinkcollege.programs.map((program) => (
              <Typography component="li" key={program.url}>
                <strong>
                  {program.website ? (
                    <TextLink href={program.website}>{program.name}</TextLink>
                  ) : (
                    program.name
                  )}
                </strong>
                {program.campuses.length > 0 && ". At "}
                {program.campuses.map((campus, index) => (
                  <Fragment key={campus.slug}>
                    {index > 0 &&
                      (index === program.campuses.length - 1 ? " and " : ", ")}
                    <TextLink
                      href={`/colleges/${encodeURIComponent(campus.slug)}`}
                    >
                      {campus.name}
                    </TextLink>
                  </Fragment>
                ))}
                {programOffers(program).map((offer) => `. ${offer}`)}.{" "}
                <TextLink href={program.url}>
                  For more info, see {program.name} on Think College
                </TextLink>
              </Typography>
            ))}
          </Box>
          <Typography>
            Source:{" "}
            <TextLink href={thinkcollege.url}>
              Think College&rsquo;s program directory
            </TextLink>
            , as of {formatMonth(thinkcollege.checked_at)}.
          </Typography>
        </>
      )}
      {ihea && (
        <Typography>
          <TextLink href={ihea.url}>{ihea.program}</TextLink>{" "}
          {ihea.status === "accredited"
            ? "is accredited by"
            : "is working toward accreditation by"}{" "}
          the{" "}
          <TextLink href="https://www.iheacouncil.org/">
            Inclusive Higher Education Accreditation Council
          </TextLink>
          , as of {formatMonth(ihea.checked_at)}.
        </Typography>
      )}
      {ctp && (
        <Typography>
          This college has a program approved for federal student aid, as of{" "}
          {formatMonth(ctp.checked_at)}. Eligible students can apply for grants
          and work-study.{" "}
          <TextLink href={ctp.url}>
            Learn about federal aid for students with intellectual disabilities
          </TextLink>
          .
        </Typography>
      )}
      <Typography>
        Programs change, so please confirm the details with the college.
      </Typography>
    </Box>
  );
}

const DREAM_KIND_LABELS: Record<string, string> = {
  chapter: "DREAM chapter",
  affiliate: "DREAM affiliate",
  student_group: "Disabled student organization",
};

const SDS_LEVEL_LABELS: Record<string, string> = {
  undergraduate: "Undergraduate",
  graduate: "Graduate",
  both: "Undergraduate & graduate",
  certificate: "Certificate",
};

const SDS_FOCUS_LABELS: Record<string, string> = {
  critical: "Critical Disability Studies",
  applied: "Applied",
  mixed: "Mixed (critical & applied)",
};

/**
 * Disability community centers, student organizations, and Disability Studies
 * programs from UIC DCC, DREAM, and SDS directories.
 */
export function DisabilityCommunitySection({
  sources,
}: {
  sources?: CollegeSources;
}) {
  const { dcc, dream, sds } = sources ?? {};
  if (!dcc && !dream && !sds) return null;

  return (
    <Box
      component="section"
      aria-labelledby="disability-community-heading"
      sx={{ my: 4, "& p": { mb: 1, color: "text.primary" } }}
    >
      <Typography
        id="disability-community-heading"
        variant="h5"
        component="h2"
        sx={headingSx}
      >
        Disability Community &amp; Studies
      </Typography>

      {dcc && (
        <Box sx={{ mb: 2.5 }}>
          <Typography
            variant="h6"
            component="h3"
            sx={{ fontWeight: 600, mb: 0.75 }}
          >
            Disability Cultural Center
          </Typography>
          <Typography>
            <strong>
              {dcc.website ? (
                <TextLink href={dcc.website}>{dcc.name}</TextLink>
              ) : (
                dcc.name
              )}
            </strong>
            {dcc.established_year
              ? ` (established ${dcc.established_year})`
              : ""}
            .
          </Typography>
          <Typography>
            Source:{" "}
            <TextLink href={dcc.url}>
              UIC National List of Disability Cultural Centers
            </TextLink>
            , as of {formatMonth(dcc.checked_at)}.
          </Typography>
        </Box>
      )}

      {dream && dream.groups.length > 0 && (
        <Box sx={{ mb: 2.5 }}>
          <Typography
            variant="h6"
            component="h3"
            sx={{ fontWeight: 600, mb: 0.75 }}
          >
            Disabled Student Organizations
          </Typography>
          <Box component="ul" sx={{ m: 0, mb: 1, pl: 3, listStyle: "disc" }}>
            {dream.groups.map((group) => (
              <Typography component="li" key={`${group.name}-${group.kind}`}>
                <strong>
                  {group.url ? (
                    <TextLink href={group.url}>{group.name}</TextLink>
                  ) : (
                    group.name
                  )}
                </strong>
                {DREAM_KIND_LABELS[group.kind]
                  ? ` — ${DREAM_KIND_LABELS[group.kind]}`
                  : ""}
              </Typography>
            ))}
          </Box>
          <Typography>
            Source:{" "}
            <TextLink href={dream.url}>
              DREAM Campus Chapters &amp; Student Groups Directory
            </TextLink>
            , as of {formatMonth(dream.checked_at)}.
          </Typography>
        </Box>
      )}

      {sds && sds.programs.length > 0 && (
        <Box sx={{ mb: 1 }}>
          <Typography
            variant="h6"
            component="h3"
            sx={{ fontWeight: 600, mb: 0.75 }}
          >
            Disability Studies Programs
          </Typography>
          <Box component="ul" sx={{ m: 0, mb: 1, pl: 3, listStyle: "disc" }}>
            {sds.programs.map((program) => (
              <Typography
                component="li"
                key={`${program.name}-${program.level}`}
              >
                <strong>
                  {program.url ? (
                    <TextLink href={program.url}>{program.name}</TextLink>
                  ) : (
                    program.name
                  )}
                </strong>
                {" — "}
                {SDS_LEVEL_LABELS[program.level] || program.level}
                {program.focus && SDS_FOCUS_LABELS[program.focus]
                  ? `, ${SDS_FOCUS_LABELS[program.focus]}`
                  : ""}
              </Typography>
            ))}
          </Box>
          <Typography>
            Source:{" "}
            <TextLink href={sds.url}>
              Society for Disability Studies Program Directory
            </TextLink>
            , as of {formatMonth(sds.checked_at)}.
          </Typography>
        </Box>
      )}
    </Box>
  );
}

const NFB_STATUS_LABELS: Record<string, string> = {
  active: "Active lawsuit",
  settled: "Settled",
  ocr_resolution: "OCR resolution agreement",
  consent_decree: "Consent decree",
};

/**
 * Higher-education accessibility legal cases and settlements documented by the
 * National Federation of the Blind (NFB).
 */
export function LegalCasesSection({ sources }: { sources?: CollegeSources }) {
  const nfb = sources?.nfb_cases;
  if (!nfb || nfb.cases.length === 0) return null;

  return (
    <Box
      component="section"
      aria-labelledby="legal-cases-heading"
      sx={{ my: 4, "& p": { mb: 1, color: "text.primary" } }}
    >
      <Typography
        id="legal-cases-heading"
        variant="h5"
        component="h2"
        sx={headingSx}
      >
        Accessibility Legal Cases &amp; Settlements
      </Typography>
      <Box component="ul" sx={{ m: 0, mb: 1.5, pl: 3, listStyle: "disc" }}>
        {nfb.cases.map((item) => (
          <Typography
            component="li"
            key={`${item.year}-${item.topic}`}
            sx={{ mb: 1 }}
          >
            <strong>
              {item.year} — {item.topic} (
              {NFB_STATUS_LABELS[item.status] || item.status}):
            </strong>{" "}
            {item.summary}{" "}
            <TextLink href={item.url}>Read NFB case details</TextLink>
          </Typography>
        ))}
      </Box>
      <Typography>
        Source:{" "}
        <TextLink href={nfb.url}>National Federation of the Blind</TextLink>, as
        of {formatMonth(nfb.checked_at)}. A past settlement or resolution
        agreement often led to formal campus accessibility policies and
        remediation; an active case reflects an ongoing legal dispute. Public
        records are not exhaustive.
      </Typography>
    </Box>
  );
}
