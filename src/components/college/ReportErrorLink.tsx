"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import TextLink from "@/components/common/TextLink";
import { SITE } from "@/config/site";

interface ReportErrorLinkProps {
  collegeName?: string;
  collegeSlug?: string;
  section?: string;
}

/**
 * Inline "Report an error" control that opens an accessible dialog allowing
 * any visitor to report outdated or incorrect college information by email
 * or by copying a pre-formatted report.
 */
export default function ReportErrorLink({
  collegeName,
  collegeSlug,
  section,
}: ReportErrorLinkProps) {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState("");
  const [copied, setCopied] = useState(false);

  const pageUrl =
    typeof window !== "undefined"
      ? window.location.href
      : collegeSlug
        ? `${SITE.url}/colleges/${encodeURIComponent(collegeSlug)}`
        : SITE.url;

  const subjectParts = [`${SITE.name} data error`, collegeName, section].filter(
    Boolean,
  );
  const subject = subjectParts.join(" — ");

  const bodyLines = [
    collegeName ? `College: ${collegeName}` : null,
    section ? `Section: ${section}` : null,
    `Page: ${pageUrl}`,
    "",
    "What needs to be corrected:",
    details.trim() || "(describe the error or outdated link/info here)",
  ].filter((line) => line !== null);
  const body = bodyLines.join("\n");

  const mailtoHref = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(
        `To: ${SITE.contactEmail}\nSubject: ${subject}\n\n${body}`,
      );
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <Link
        component="button"
        type="button"
        underline="always"
        onClick={() => {
          setCopied(false);
          setOpen(true);
        }}
        sx={{
          fontSize: "inherit",
          fontFamily: "inherit",
          verticalAlign: "baseline",
          color: "primary.main",
          cursor: "pointer",
        }}
      >
        Report an error
      </Link>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="report-error-title"
      >
        <DialogTitle id="report-error-title">Report an error</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              Spotted an outdated phone number, broken link, or incorrect detail
              {collegeName ? ` for ${collegeName}` : ""}? Let us know below.
            </Typography>
            <TextField
              label="What is incorrect or outdated?"
              placeholder="e.g., The Disability Services phone number changed to..."
              multiline
              minRows={3}
              fullWidth
              value={details}
              onChange={(e) => {
                setDetails(e.target.value);
                setCopied(false);
              }}
            />
            {copied && (
              <Alert severity="success" role="status">
                Report details copied to your clipboard. You can paste them into
                an email to {SITE.contactEmail}.
              </Alert>
            )}
            {collegeSlug && (
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Work at this college?{" "}
                  <TextLink
                    href={`/colleges/${encodeURIComponent(collegeSlug)}/edit`}
                  >
                    Update this college&rsquo;s information directly
                  </TextLink>
                  .
                </Typography>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, flexWrap: "wrap", gap: 1 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="outlined" onClick={handleCopy}>
            Copy report
          </Button>
          <Button
            variant="contained"
            component="a"
            href={mailtoHref}
            onClick={() => setOpen(false)}
          >
            Send by email
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
