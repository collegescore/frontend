"use client";

import { useRef, useState } from "react";
import {
  Box,
  Checkbox,
  Container,
  FormControlLabel,
  Typography,
} from "@mui/material";
import BasicButton from "@/components/common/BasicButton";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";
import { ACCESSIBILITY_FLAGS } from "@/components/common/collegeCardData";
import {
  CARD_DETAILS,
  COLLEGE_SECTIONS,
  saveViewChoices,
  useViewChoices,
  withName,
} from "@/lib/viewChoices";

interface ChoiceGroupProps {
  id: string;
  title: string;
  children: React.ReactNode;
  options: { key: string; label: string }[];
  isChecked: (key: string) => boolean;
  onChange: (key: string, isChecked: boolean) => void;
}

const ChoiceGroup = ({
  id,
  title,
  children,
  options,
  isChecked,
  onChange,
}: ChoiceGroupProps) => (
  <Box component="section" aria-labelledby={id} sx={{ mb: 5 }}>
    <Typography
      id={id}
      variant="h5"
      component="h2"
      sx={{ fontWeight: 700, mb: 1 }}
    >
      {title}
    </Typography>
    <Typography id={`${id}-help`} sx={{ mb: 1 }}>
      {children}
    </Typography>
    <Box
      role="group"
      aria-labelledby={id}
      aria-describedby={`${id}-help`}
      sx={{ columnCount: { md: 2 } }}
    >
      {options.map(({ key, label }) => (
        <FormControlLabel
          key={key}
          control={
            <Checkbox
              checked={isChecked(key)}
              onChange={(event) => onChange(key, event.target.checked)}
            />
          }
          label={label}
          sx={{ display: "flex", breakInside: "avoid" }}
        />
      ))}
    </Box>
  </Box>
);

/** Lets people choose what they see in search results and on college pages. */
export default function SettingsView() {
  const { lookingFor, hiddenDetails, hiddenSections } = useViewChoices();
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Includes any section that was hidden on a college page but isn't listed here
  const sections = [
    ...new Set([...Object.values(COLLEGE_SECTIONS), ...hiddenSections]),
  ];

  const reset = () => {
    saveViewChoices({ lookingFor: [], hiddenDetails: [], hiddenSections: [] });
    setAnnouncement("Your choices are cleared.");
    headingRef.current?.focus();
  };

  return (
    <Container maxWidth="md" sx={{ py: 6, color: "text.primary" }}>
      <ScreenReaderAnnouncement message={announcement} />
      <Typography
        ref={headingRef}
        tabIndex={-1}
        variant="h4"
        component="h1"
        sx={{ fontWeight: 800, mb: 1, scrollMarginTop: 96 }}
      >
        Settings
      </Typography>
      <Typography sx={{ mb: 4 }}>
        Choose what matters to you. Changes are saved right away, and only in
        this browser. You don&rsquo;t need to sign in.
      </Typography>

      <ChoiceGroup
        id="looking-for"
        title="What I’m looking for"
        options={ACCESSIBILITY_FLAGS.map(({ key, accessibleLabel }) => ({
          key,
          label: accessibleLabel,
        }))}
        isChecked={(key) => lookingFor.includes(key)}
        onChange={(key, isIn) =>
          saveViewChoices({ lookingFor: withName(lookingFor, key, isIn) })
        }
      >
        Search results show these first when a college has them. You can also
        filter by them in one step. If a college doesn&rsquo;t show one, we may
        just not know about it.
      </ChoiceGroup>

      <ChoiceGroup
        id="card-details"
        title="Details in search results"
        options={CARD_DETAILS}
        isChecked={(key) => !hiddenDetails.includes(key)}
        onChange={(key, isShown) =>
          saveViewChoices({
            hiddenDetails: withName(hiddenDetails, key, !isShown),
          })
        }
      >
        Show these for each college, when we have them.
      </ChoiceGroup>

      <ChoiceGroup
        id="college-sections"
        title="Sections on college pages"
        options={sections.map((name) => ({ key: name, label: name }))}
        isChecked={(name) => !hiddenSections.includes(name)}
        onChange={(name, isShown) =>
          saveViewChoices({
            hiddenSections: withName(hiddenSections, name, !isShown),
          })
        }
      >
        Show these for each college, when we have them.
      </ChoiceGroup>

      <BasicButton text="Clear my choices" variant="outlined" onClick={reset} />
    </Container>
  );
}
