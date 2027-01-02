import { Box, Button, IconButton, Tooltip, Typography } from "@mui/material";
import AccessibleIcon from "@mui/icons-material/Accessible";
import LanguageIcon from "@mui/icons-material/Language";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { formatMonth, oldContactFields } from "../college/SourceNote";
import type { College } from "@/types/college";

/** A link that is safe to open, or null. Many are stored as "www.example.edu/". */
export const webLink = (address?: string | null): string | null => {
  const text = address?.trim() ?? "";
  const link = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const { hostname } = new URL(link);
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+\.?$/i.test(hostname) ? link : null;
  } catch {
    return null;
  }
};

interface CampusLinksProps {
  college: College;
  /** Icons on cards, and buttons with words on the college's own page */
  variant: "icons" | "buttons";
  /** More buttons for the same row */
  children?: React.ReactNode;
}

/** Links to the college's website and its disability office's website. */
export default function CampusLinks({
  college,
  variant,
  children,
}: CampusLinksProps) {
  const info = college.accessibility_info;
  const links = [
    {
      name: "College website",
      href: webLink(
        college.inst_url || college.university_summary?.website_url,
      ),
      Icon: LanguageIcon,
    },
    {
      name: "Disability office website",
      href: webLink(info?.dso_url),
      Icon: AccessibleIcon,
      // Most of these links are from 2019. Lists of colleges don't have the date
      note: "may be out of date",
    },
  ].filter((link) => link.href);
  if (links.length === 0 && !children) return null;

  if (variant === "icons") {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          position: "relative",
          zIndex: 2,
          mt: -0.75,
        }}
      >
        {links.map(({ name, href, Icon, note }) => {
          const label = note ? `${name} (${note})` : name;
          return (
            <Tooltip key={name} title={label}>
              <IconButton
                component="a"
                href={href!}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label}, ${college.name} (opens in a new tab)`}
                color="primary"
                sx={{
                  p: 0.75,
                  "&:focus-visible": {
                    outline: "2px solid",
                    outlineColor: "primary.main",
                  },
                }}
              >
                <Icon fontSize="small" aria-hidden="true" />
              </IconButton>
            </Tooltip>
          );
        })}
      </Box>
    );
  }

  const cedar = college.sources?.cedar;
  const isOfficeOld =
    !!info && oldContactFields(info, cedar).includes("dso_url");
  return (
    <Box sx={{ mt: 2 }}>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
          "& .MuiButton-root": { px: 2, py: 0.75 },
        }}
      >
        {links.map(({ name, href, Icon, note }) => (
          <Button
            key={name}
            component="a"
            href={href!}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            startIcon={<Icon aria-hidden="true" />}
            endIcon={<OpenInNewIcon aria-hidden="true" />}
            aria-describedby={
              note && isOfficeOld ? "office-website-note" : undefined
            }
            sx={{ fontWeight: 600, textTransform: "none" }}
          >
            {name}
            <Box component="span" className="sr-only">
              {" "}
              (opens in a new tab)
            </Box>
          </Button>
        ))}
        {children}
      </Box>
      {isOfficeOld && (
        <Typography
          id="office-website-note"
          variant="body2"
          sx={{ mt: 1, color: "text.primary" }}
        >
          The disability office link may be out of date. It was last checked in{" "}
          {formatMonth(cedar?.checked_at)}.
        </Typography>
      )}
    </Box>
  );
}
