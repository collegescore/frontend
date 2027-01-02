"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Box, Link, Typography } from "@mui/material";
import BasicButton from "@/components/common/BasicButton";
import TextLink from "@/components/common/TextLink";
import ReportErrorLink from "@/components/college/ReportErrorLink";
import { preferredScrollBehavior } from "@/lib/utils";

interface Section {
  id: string;
  label: string;
  isSub: boolean;
}

// Headings in here are details, such as one review or the numbers in a tab
const DETAILS = "li, [role=tabpanel], .MuiAccordionDetails-root";

const nameOf = (el: HTMLElement) =>
  el.dataset.section ?? el.textContent?.trim() ?? "";

/** Finds the sections on the page, which are its headings and tabs. */
const findSections = (content: HTMLElement): Section[] =>
  [...content.querySelectorAll<HTMLElement>("h2, h3, [role=tab]")]
    .filter((el) => !el.parentElement?.closest(DETAILS))
    .map((el, i) => {
      el.id ||= `page-section-${i}`;
      return {
        id: el.id,
        label: nameOf(el),
        isSub: el.tagName !== "H2",
      };
    });

/** Goes to a section, and opens it if it is a closed section or another tab. */
const goTo = (id: string) => {
  const target = document.getElementById(id);
  if (!target) return;
  const button =
    target.getAttribute("role") === "tab"
      ? target
      : target.querySelector<HTMLElement>("button[aria-expanded]");
  if (
    button?.getAttribute("aria-expanded") === "false" ||
    button?.getAttribute("aria-selected") === "false"
  ) {
    button.click();
  }
  if (!button) target.tabIndex = -1;
  target.scrollIntoView({ behavior: preferredScrollBehavior() });
  (button ?? target).focus({ preventScroll: true });
};

/**
 * Lists the sections on a college page beside it on wide screens (and in a
 * toggleable menu on narrow screens), with quick links to customize sections
 * and report an error.
 */
export default function PageSections({
  children,
  collegeName,
  collegeSlug,
}: {
  children: React.ReactNode;
  collegeName?: string;
  collegeSlug?: string;
}) {
  const content = useRef<HTMLDivElement>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useLayoutEffect(() => {
    const element = content.current;
    if (!element) return;
    const update = () => {
      const found = findSections(element);
      setSections((old) =>
        JSON.stringify(old) === JSON.stringify(found) ? old : found,
      );
    };
    update();
    // Some sections come later, such as reviews
    const observer = new MutationObserver(update);
    observer.observe(element, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <Box sx={{ display: { lg: "flex" }, gap: 5, alignItems: "flex-start" }}>
      {sections.length > 0 && (
        <Box
          sx={{
            mt: { xs: 3, lg: 4 },
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            flex: { lg: "0 0 256px" },
            position: { lg: "sticky" },
            top: 88, // Below the header
            maxHeight: { lg: "calc(100vh - 104px)" },
            overflowY: { lg: "auto" },
          }}
        >
          <Box component="nav" aria-labelledby="page-sections-heading">
            <Typography
              id="page-sections-heading"
              component="h2"
              sx={{ fontWeight: 700, mb: 1 }}
            >
              On this page
            </Typography>
            <BasicButton
              text={isOpen ? "Hide sections" : "Show sections"}
              variant="outlined"
              aria-expanded={isOpen}
              aria-controls="page-sections-list"
              onClick={() => setIsOpen(!isOpen)}
              fullWidth
              sx={{ display: { lg: "none" } }}
            />
            <Box
              component="ul"
              role="list"
              id="page-sections-list"
              sx={{
                display: { xs: isOpen ? "block" : "none", lg: "block" },
                listStyle: "none",
                m: 0,
                mt: { xs: 1, lg: 0 },
                p: 0,
              }}
            >
              {sections.map(({ id, label, isSub }) => (
                <Box component="li" key={id} sx={{ pl: isSub ? 2 : 0 }}>
                  <Link
                    href={`#${id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      // Close first, so that the page doesn't move after the jump
                      flushSync(() => setIsOpen(false));
                      goTo(id);
                    }}
                    underline="hover"
                    sx={{
                      display: "block",
                      py: 0.5,
                      fontSize: isSub ? "0.875rem" : "0.9375rem",
                      fontWeight: isSub ? 400 : 600,
                    }}
                  >
                    {label}
                  </Link>
                </Box>
              ))}
            </Box>
          </Box>
          <Box
            sx={{
              display: { xs: isOpen ? "block" : "none", lg: "block" },
              mt: 1.5,
              pt: 1.5,
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography variant="body2">
              <TextLink href="/account?tab=settings">
                Customize sections
              </TextLink>
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.75 }}>
              <ReportErrorLink
                collegeName={collegeName}
                collegeSlug={collegeSlug}
              />
            </Typography>
          </Box>
        </Box>
      )}
      <Box
        ref={content}
        sx={{
          flex: 1,
          minWidth: 0,
          "& h2, & h3, & [role=tab]": { scrollMarginTop: 96 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
