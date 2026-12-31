"use client";

import { Box, Link as MuiLink } from "@mui/material";
import NextLink from "next/link";

interface TextLinkProps {
  href: string;
  children: React.ReactNode;
}

/** An underlined link inside text. Links to other sites open in a new tab. */
export default function TextLink({ href, children }: TextLinkProps) {
  if (href.startsWith("/")) {
    return (
      <MuiLink component={NextLink} href={href} underline="always">
        {children}
      </MuiLink>
    );
  }
  if (href.startsWith("mailto:")) {
    return (
      <MuiLink href={href} underline="always">
        {children}
      </MuiLink>
    );
  }
  return (
    <MuiLink
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      underline="always"
    >
      {children}
      <Box component="span" className="sr-only">
        {" "}
        (opens in a new tab)
      </Box>
    </MuiLink>
  );
}
