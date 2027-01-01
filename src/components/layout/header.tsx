"use client";
import React, { useState } from "react";
import {
  Alert,
  AppBar,
  Button,
  Toolbar,
  Typography,
  Container,
  Box,
  Link as MuiLink,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  Snackbar,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import AddReviewButton from "../common/AddReviewButton";
import { FEATURE_FLAGS } from "@/config/flag";
import { useSignOut } from "@/lib/useSignOut";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { signedIn, signOut, message, clearMessage } = useSignOut();
  const pathname = usePathname();

  // List of navigation links
  const navLinks = [
    { name: "Browse", href: "/search" },
    { name: "About", href: "/about" },
  ].filter((link) => {
    // If the link is 'Browse' and search is NOT enabled, hide it
    if (link.name === "Browse" && !FEATURE_FLAGS.isSearchEnabled) {
      return false;
    }
    return true;
  });

  const handleMobileMenuToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuOpen(false);
  };

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      component="header"
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider", // Uses the standard MUI divider color, a subtle gray
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ justifyContent: "space-between" }}>
          {/* The logo is the only link to the home page here */}
          <NextLink
            href="/"
            aria-label="College Score home"
            aria-current={pathname === "/" ? "page" : undefined}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                color: "grayscale.dark",
                fontWeight: 700,
              }}
            >
              <Box
                component="img"
                src="/images/college-score-logo.svg"
                alt=""
                aria-hidden="true"
                sx={{ height: 44, width: "auto" }}
              />
              <Typography
                variant="h6"
                component="span"
                sx={{ fontWeight: 700 }}
              >
                College Score
              </Typography>
            </Box>
          </NextLink>

          {/* Navigation Link Section - Desktop */}
          <Box
            component="nav"
            aria-label="Primary"
            sx={{
              display: { xs: "none", md: "flex" },
              gap: { md: 2, lg: 4 },
              whiteSpace: "nowrap",
              alignItems: "center",
            }}
          >
            {navLinks.map((link) => {
              const isCurrent = pathname === link.href;
              return (
                <MuiLink
                  key={link.name}
                  component={NextLink}
                  href={link.href}
                  aria-current={isCurrent ? "page" : undefined}
                  underline="none"
                  sx={{
                    color: isCurrent ? "grayscale.dark" : "grayscale.main",
                    fontWeight: isCurrent ? 700 : 525,
                    transition: "color 0.2s ease-in-out",
                    "&:hover": {
                      color: "grayscale.dark", // changes to darker gray on hover/click
                    },
                    "&:focus-visible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: "4px",
                    },
                  }}
                >
                  {link.name}
                </MuiLink>
              );
            })}

            {/* Call to action button to add a review */}
            <AddReviewButton
              text="Add Review"
              color="primary"
              ariaLabel="Add Review"
            />
            {signedIn && (
              <>
                <MuiLink
                  component={NextLink}
                  href="/saved"
                  aria-current={pathname === "/saved" ? "page" : undefined}
                  underline="none"
                  sx={{
                    color:
                      pathname === "/saved"
                        ? "grayscale.dark"
                        : "grayscale.main",
                    fontWeight: pathname === "/saved" ? 700 : 525,
                    transition: "color 0.2s ease-in-out",
                    "&:hover": {
                      color: "grayscale.dark",
                    },
                    "&:focus-visible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: "4px",
                    },
                  }}
                >
                  Saved
                </MuiLink>
                <MuiLink
                  component={NextLink}
                  href="/my-reviews"
                  aria-current={pathname === "/my-reviews" ? "page" : undefined}
                  underline="none"
                  sx={{
                    color:
                      pathname === "/my-reviews"
                        ? "grayscale.dark"
                        : "grayscale.main",
                    fontWeight: pathname === "/my-reviews" ? 700 : 525,
                    transition: "color 0.2s ease-in-out",
                    "&:hover": {
                      color: "grayscale.dark",
                    },
                    "&:focus-visible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: "4px",
                    },
                  }}
                >
                  My Reviews
                </MuiLink>
                <Button color="inherit" onClick={signOut}>
                  Sign out
                </Button>
              </>
            )}
          </Box>

          {/* Hamburger Menu - Mobile */}
          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <IconButton
              onClick={handleMobileMenuToggle}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              sx={{
                color: "grayscale.dark",
                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: "4px",
                },
              }}
            >
              <MenuIcon aria-hidden="true" />
            </IconButton>
          </Box>
        </Toolbar>
      </Container>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="top"
        open={mobileMenuOpen}
        onClose={handleMobileMenuClose}
        sx={{
          "& .MuiDrawer-paper": {
            marginTop: "56px", // Below the header
          },
        }}
      >
        <Box
          sx={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Menu
          </Typography>
          <IconButton
            onClick={handleMobileMenuClose}
            aria-label="Close navigation menu"
            sx={{
              "&:focus-visible": {
                outline: "2px solid",
                outlineColor: "primary.main",
                outlineOffset: "4px",
              },
            }}
          >
            <CloseIcon aria-hidden="true" />
          </IconButton>
        </Box>
        <Box
          component="nav"
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
        >
          <List>
            {navLinks.map((link) => {
              const isCurrent = pathname === link.href;
              return (
                <ListItem key={link.name} disablePadding>
                  <ListItemButton
                    component={NextLink}
                    href={link.href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={handleMobileMenuClose}
                    sx={{
                      color: isCurrent ? "grayscale.dark" : "grayscale.main",
                      fontWeight: isCurrent ? 700 : 525,
                      "&:focus-visible": {
                        outline: "2px solid",
                        outlineColor: "primary.main",
                        outlineOffset: "4px",
                      },
                    }}
                  >
                    {link.name}
                  </ListItemButton>
                </ListItem>
              );
            })}
            <ListItem disablePadding>
              <ListItemButton
                onClick={handleMobileMenuClose}
                component={NextLink}
                href="/review"
                aria-current={pathname === "/review" ? "page" : undefined}
                sx={{
                  color: "primary.main",
                  fontWeight: 600,
                  "&:focus-visible": {
                    outline: "2px solid",
                    outlineColor: "primary.main",
                    outlineOffset: "4px",
                  },
                }}
              >
                Add Review
              </ListItemButton>
            </ListItem>
            {signedIn && (
              <>
                <ListItem disablePadding>
                  <ListItemButton
                    component={NextLink}
                    href="/saved"
                    aria-current={pathname === "/saved" ? "page" : undefined}
                    onClick={handleMobileMenuClose}
                    sx={{
                      color:
                        pathname === "/saved"
                          ? "grayscale.dark"
                          : "grayscale.main",
                      fontWeight: pathname === "/saved" ? 700 : 525,
                    }}
                  >
                    Saved
                  </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                  <ListItemButton
                    component={NextLink}
                    href="/my-reviews"
                    aria-current={
                      pathname === "/my-reviews" ? "page" : undefined
                    }
                    onClick={handleMobileMenuClose}
                    sx={{
                      color:
                        pathname === "/my-reviews"
                          ? "grayscale.dark"
                          : "grayscale.main",
                      fontWeight: pathname === "/my-reviews" ? 700 : 525,
                    }}
                  >
                    My Reviews
                  </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                  <ListItemButton
                    component="button"
                    onClick={() => {
                      handleMobileMenuClose();
                      signOut();
                    }}
                    sx={{ color: "grayscale.main", fontWeight: 525 }}
                  >
                    Sign out
                  </ListItemButton>
                </ListItem>
              </>
            )}
          </List>
        </Box>
      </Drawer>
      <Snackbar open={!!message} autoHideDuration={6000} onClose={clearMessage}>
        <Alert severity="info" onClose={clearMessage}>
          {message}
        </Alert>
      </Snackbar>
    </AppBar>
  );
};

export default Header;
