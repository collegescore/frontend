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
