"use client";
import React, { useEffect, useRef, useState } from "react";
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
  Menu,
  MenuItem,
  Snackbar,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import AddReviewButton from "../common/AddReviewButton";
import SiteSearch from "../common/SiteSearch";
import { FEATURE_FLAGS } from "@/config/flag";
import { rememberReturnPath } from "@/lib/returnPath";
import { useSignOut } from "@/lib/useSignOut";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { signedIn, signOut, message, clearMessage } = useSignOut();
  const pathname = usePathname();
  // The home page has its own large search box
  const hasSearch = FEATURE_FLAGS.isSearchEnabled && pathname !== "/";
  // On small screens the box opens under the header, and /search has its own
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const smallSearchRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isSearchOpen) smallSearchRef.current?.querySelector("input")?.focus();
  }, [isSearchOpen]);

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

  // Settings don't need an account
  const accountLinks = [
    ...(signedIn
      ? [
          { name: "Saved", href: "/saved" },
          { name: "My Reviews", href: "/my-reviews" },
        ]
      : []),
    { name: "Settings", href: "/settings" },
    ...(signedIn === false ? [{ name: "Sign in", href: "/login" }] : []),
  ];
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);
  const closeAccountMenu = () => setAccountAnchor(null);
  // So that signing in comes back to this page
  const rememberPage = () =>
    rememberReturnPath(window.location.pathname + window.location.search);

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

          {hasSearch && (
            <Box
              role="search"
              aria-label="Colleges"
              sx={{
                display: { xs: "none", lg: "block" },
                flex: "1 1 0",
                maxWidth: 440,
                mx: 4,
              }}
            >
              <SiteSearch size="small" margin={0} />
            </Box>
          )}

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
            {signedIn ? (
              <>
                <Button
                  id="account-button"
                  color="inherit"
                  aria-haspopup="menu"
                  aria-expanded={!!accountAnchor}
                  aria-controls={accountAnchor ? "account-menu" : undefined}
                  onClick={(event) => setAccountAnchor(event.currentTarget)}
                  endIcon={<ExpandMoreIcon aria-hidden="true" />}
                >
                  Account
                </Button>
                <Menu
                  id="account-menu"
                  anchorEl={accountAnchor}
                  open={!!accountAnchor}
                  onClose={closeAccountMenu}
                  slotProps={{ list: { "aria-labelledby": "account-button" } }}
                >
                  {accountLinks.map(({ name, href }) => (
                    <MenuItem
                      key={href}
                      component={NextLink}
                      href={href}
                      aria-current={pathname === href ? "page" : undefined}
                      onClick={closeAccountMenu}
                    >
                      {name}
                    </MenuItem>
                  ))}
                  <MenuItem
                    onClick={() => {
                      closeAccountMenu();
                      signOut();
                    }}
                  >
                    Sign out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              accountLinks.map(({ name, href }) => (
                <MuiLink
                  key={href}
                  component={NextLink}
                  href={href}
                  onClick={href === "/login" ? rememberPage : undefined}
                  aria-current={pathname === href ? "page" : undefined}
                  underline="none"
                  sx={{
                    color:
                      pathname === href ? "grayscale.dark" : "grayscale.main",
                    fontWeight: pathname === href ? 700 : 525,
                    "&:hover": { color: "grayscale.dark" },
                    "&:focus-visible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: "4px",
                    },
                  }}
                >
                  {name}
                </MuiLink>
              ))
            )}
          </Box>

          {hasSearch && pathname !== "/search" && (
            <IconButton
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search for a college"
              aria-expanded={isSearchOpen}
              aria-controls="small-screen-search"
              sx={{
                display: { lg: "none" },
                order: { md: 1 },
                ml: { xs: "auto", md: 1 },
                color: "grayscale.dark",
                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: "4px",
                },
              }}
            >
              {isSearchOpen ? (
                <CloseIcon aria-hidden="true" />
              ) : (
                <SearchIcon aria-hidden="true" />
              )}
            </IconButton>
          )}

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
        {hasSearch && pathname !== "/search" && (
          <Box
            id="small-screen-search"
            ref={smallSearchRef}
            role="search"
            aria-label="Colleges"
            sx={{
              display: { xs: isSearchOpen ? "block" : "none", lg: "none" },
              pb: 1.5,
            }}
          >
            {isSearchOpen && (
              <SiteSearch
                size="small"
                margin={0}
                onDone={() => setIsSearchOpen(false)}
              />
            )}
          </Box>
        )}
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
            {accountLinks.map(({ name, href }) => (
              <ListItem key={href} disablePadding>
                <ListItemButton
                  component={NextLink}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={() => {
                    if (href === "/login") rememberPage();
                    handleMobileMenuClose();
                  }}
                  sx={{
                    color:
                      pathname === href ? "grayscale.dark" : "grayscale.main",
                    fontWeight: pathname === href ? 700 : 525,
                  }}
                >
                  {name}
                </ListItemButton>
              </ListItem>
            ))}
            {signedIn && (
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
