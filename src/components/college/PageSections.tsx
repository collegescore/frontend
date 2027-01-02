"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  Box,
  Checkbox,
  FormControlLabel,
  Link,
  Typography,
} from "@mui/material";
import BasicButton from "@/components/common/BasicButton";
import TextLink from "@/components/common/TextLink";
import { saveViewChoices, useViewChoices, withName } from "@/lib/viewChoices";
import { preferredScrollBehavior } from "@/lib/utils";

interface Section {
  id: string;
  label: string;
  isSub: boolean;
  group: string; // The main section that it is in
}

// Headings in here are details, such as one review or the numbers in a tab
const DETAILS = "li, [role=tabpanel], .MuiAccordionDetails-root";

const nameOf = (el: HTMLElement) =>
  el.dataset.section ?? el.textContent?.trim() ?? "";

/** Finds the sections on the page, which are its headings and tabs. */
const findSections = (content: HTMLElement): Section[] => {
  let group = "";
  return [...content.querySelectorAll<HTMLElement>("h2, h3, [role=tab]")]
    .filter((el) => !el.parentElement?.closest(DETAILS))
    .map((el, i) => {
      el.id ||= `page-section-${i}`;
      const label = nameOf(el);
      const isSub = el.tagName !== "H2";
      if (!isSub) group = label;
      return { id: el.id, label, isSub, group };
    });
};

/** Hides the sections that aren't wanted. Each is directly inside the content. */
const hideSections = (content: HTMLElement, hidden: string[]) => {
  for (const part of content.children) {
    const name = [...part.querySelectorAll<HTMLElement>("h2")].map(nameOf)[0];
    if (!name || !(part instanceof HTMLElement)) continue;
    part.style.display = hidden.includes(name) ? "none" : "";
  }
};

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
 * Lists the information there is about a college, beside it on wide screens.
 * People can hide sections, on every college's page.
 */
export default function PageSections({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isChoosing, setIsChoosing] = useState(false);
  const { hiddenSections: hidden } = useViewChoices();
  const choose = (names: string[]) =>
    saveViewChoices({ hiddenSections: names });

  // Before the page is painted, so that hidden sections don't flash
  useLayoutEffect(() => {
    const element = content.current;
    if (!element) return;
    const update = () => {
      hideSections(element, hidden);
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
  }, [hidden]);

  const mainSections = sections.filter((section) => !section.isSub);
  const hiddenCount = mainSections.filter(({ label }) =>
    hidden.includes(label),
  ).length;
  const shownSections = sections.filter(({ group }) => !hidden.includes(group));

  return (
    <Box sx={{ display: { lg: "flex" }, gap: 5, alignItems: "flex-start" }}>
      <Box
        component="nav"
        aria-labelledby="page-sections-heading"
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
        <Typography
          id="page-sections-heading"
          ref={heading}
          tabIndex={-1}
          component="h2"
          sx={{ fontWeight: 700, mb: 1 }}
        >
          On this page
        </Typography>
        <BasicButton
          text={isOpen ? "Hide list" : "Show list"}
          variant="outlined"
          aria-expanded={isOpen}
          aria-controls="page-sections-list"
          onClick={() => setIsOpen(!isOpen)}
          fullWidth
          sx={{ display: { lg: "none" } }}
        />
        <Box
          id="page-sections-list"
          sx={{
            display: { xs: isOpen ? "block" : "none", lg: "block" },
            mt: { xs: 1, lg: 0 },
          }}
        >
          {isChoosing ? (
            <Box
              component="fieldset"
              sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}
            >
              <Typography
                component="legend"
                variant="body2"
                sx={{ p: 0, mb: 1 }}
              >
                Choose what to see on every college&rsquo;s page. Your choices
                are saved only in this browser.
              </Typography>
              {mainSections.map(({ id, label }) => (
                <FormControlLabel
                  key={id}
                  control={
                    <Checkbox
                      size="small"
                      checked={!hidden.includes(label)}
                      onChange={(event) =>
                        choose(withName(hidden, label, !event.target.checked))
                      }
                    />
                  }
                  label={label}
                  sx={{
                    display: "flex",
                    "& .MuiFormControlLabel-label": { fontSize: "0.9375rem" },
                  }}
                />
              ))}
            </Box>
          ) : (
            <Box
              component="ul"
              role="list"
              sx={{
                listStyle: "none",
                m: 0,
                p: 0,
              }}
            >
              {shownSections.map(({ id, label, isSub }) => (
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
          )}
          {isChoosing && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              <TextLink href="/settings">More choices in Settings</TextLink>
            </Typography>
          )}
          <BasicButton
            text={isChoosing ? "Done" : "Choose sections"}
            variant="outlined"
            onClick={() => setIsChoosing(!isChoosing)}
            fullWidth
            sx={{ mt: 1.5, px: 1, py: 0.5 }}
          />
        </Box>
        {/* Always here, so that screen readers hear it change */}
        <Typography
          role="status"
          variant="body2"
          sx={{ mt: hiddenCount ? 1.5 : 0 }}
        >
          {hiddenCount > 0 &&
            `${hiddenCount} ${hiddenCount === 1 ? "section" : "sections"} hidden`}
        </Typography>
        {hiddenCount > 0 && (
          <BasicButton
            text="Show all"
            ariaLabel="Show all sections"
            variant="text"
            onClick={() => {
              // This button goes away, so focus goes to the heading
              heading.current?.focus();
              choose([]);
            }}
            sx={{ px: 0.5, py: 0.25, minWidth: 0 }}
          />
        )}
      </Box>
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
