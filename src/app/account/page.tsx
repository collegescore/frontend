"use client";

import React, { Suspense, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  Select,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";
import SignInPanel from "@/components/auth/SignInPanel";
import MyReviewsSection from "@/components/account/MyReviewsSection";
import SavedCollegesSection from "@/components/account/SavedCollegesSection";
import { SORT_OPTIONS } from "@/types/search_filters";
import {
  CARD_DETAIL_OPTIONS,
  LOOKING_FOR_OPTIONS,
  SECTION_PREFERENCE_OPTIONS,
  useUserPreferences,
} from "@/lib/userPreferences";

type AccountTab = "reviews" | "saved" | "settings" | "security";
const TAB_KEYS: AccountTab[] = ["reviews", "saved", "settings", "security"];

const SECTION_GROUPS: {
  id: "disability" | "city" | "general";
  title: string;
}[] = [
  { id: "disability", title: "Disability & Accessibility Sections" },
  { id: "city", title: "City & Regional Context" },
  { id: "general", title: "General Campus Info" },
];

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTab = searchParams?.get("tab");
  const urlTab: AccountTab =
    rawTab === "saved" || rawTab === "settings" || rawTab === "security"
      ? rawTab
      : "reviews";
  const [selectedTab, setSelectedTab] = useState<AccountTab | null>(null);
  const activeTab = selectedTab ?? urlTab;
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [settingsMessage, setSettingsMessage] = useState("");
  const {
    preferences,
    isHidden,
    toggleSection,
    toggleCardDetail,
    toggleLookingFor,
    setDefaultSortBy,
    resetPreferences,
    saving,
    saveError,
  } = useUserPreferences();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCheckingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setCheckingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleTabChange = (_event: React.SyntheticEvent, nextIndex: number) => {
    const nextTab = TAB_KEYS[nextIndex] ?? "reviews";
    setSelectedTab(nextTab);
    router.replace(`/account?tab=${nextTab}`, { scroll: false });
  };

  const handleToggleSection = async (
    key: (typeof SECTION_PREFERENCE_OPTIONS)[number]["key"],
  ) => {
    setSettingsMessage("");
    await toggleSection(key);
    setSettingsMessage("Display preferences saved.");
  };

  const handleToggleCardDetail = async (
    key: (typeof CARD_DETAIL_OPTIONS)[number]["key"],
  ) => {
    setSettingsMessage("");
    await toggleCardDetail(key);
    setSettingsMessage("Search card preferences saved.");
  };

  const handleToggleLookingFor = async (
    key: (typeof LOOKING_FOR_OPTIONS)[number]["key"],
  ) => {
    setSettingsMessage("");
    await toggleLookingFor(key);
    setSettingsMessage("Preferences saved.");
  };

  const handleSortChange = async (value: string) => {
    setSettingsMessage("");
    await setDefaultSortBy(value);
    setSettingsMessage("Default search ranking saved.");
  };

  const handleResetSettings = async () => {
    setSettingsMessage("");
    await resetPreferences();
    setSettingsMessage("Display preferences reset to defaults.");
  };

  if (checkingAuth) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress aria-label="Checking sign-in status" />
      </Box>
    );
  }

  if (!session) {
    return <SignInPanel title="Sign in to your account" />;
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={3}>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              component="h1"
              sx={{ fontWeight: 800, mb: 0.5 }}
            >
              My Account
            </Typography>
            {session.user?.email && (
              <Typography variant="body2" color="text.secondary">
                Signed in as <strong>{session.user.email}</strong>
              </Typography>
            )}
          </Box>
          <Stack direction="row" spacing={1.5} flexWrap="wrap">
            <Button variant="outlined" component={NextLink} href="/logout">
              Sign out
            </Button>
          </Stack>
        </Box>

        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs
            value={TAB_KEYS.indexOf(activeTab)}
            onChange={handleTabChange}
            aria-label="Account sections"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab
              id="account-tab-reviews"
              aria-controls="account-tabpanel-reviews"
              label="My Reviews"
              sx={{ textTransform: "none", fontWeight: 600 }}
            />
            <Tab
              id="account-tab-saved"
              aria-controls="account-tabpanel-saved"
              label="Saved Colleges"
              sx={{ textTransform: "none", fontWeight: 600 }}
            />
            <Tab
              id="account-tab-settings"
              aria-controls="account-tabpanel-settings"
              label="Display Settings"
              sx={{ textTransform: "none", fontWeight: 600 }}
            />
            <Tab
              id="account-tab-security"
              aria-controls="account-tabpanel-security"
              label="Account & Sign Out"
              sx={{ textTransform: "none", fontWeight: 600 }}
            />
          </Tabs>
        </Box>

        {/* TAB 1: MY REVIEWS */}
        <Box
          role="tabpanel"
          id="account-tabpanel-reviews"
          aria-labelledby="account-tab-reviews"
          hidden={activeTab !== "reviews"}
        >
          {activeTab === "reviews" && (
            <Stack spacing={2}>
              <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
                My Reviews
              </Typography>
              <MyReviewsSection cardHeadingLevel="h3" />
            </Stack>
          )}
        </Box>

        {/* TAB 2: SAVED COLLEGES */}
        <Box
          role="tabpanel"
          id="account-tabpanel-saved"
          aria-labelledby="account-tab-saved"
          hidden={activeTab !== "saved"}
        >
          {activeTab === "saved" && <SavedCollegesSection headingLevel="h2" />}
        </Box>

        {/* TAB 2: DISPLAY SETTINGS */}
        <Box
          role="tabpanel"
          id="account-tabpanel-settings"
          aria-labelledby="account-tab-settings"
          hidden={activeTab !== "settings"}
        >
          <Stack spacing={3}>
            <Box>
              <Typography
                variant="h5"
                component="h2"
                sx={{ fontWeight: 700, mb: 0.5 }}
              >
                Display Settings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Choose which sections appear on college pages and set your
                preferred default ranking order on the search page. Uncheck any
                section you want to hide.
              </Typography>
            </Box>

            {settingsMessage && !saveError && (
              <Alert
                severity="success"
                role="status"
                onClose={() => setSettingsMessage("")}
              >
                {settingsMessage}
              </Alert>
            )}

            {saveError && (
              <Alert severity="warning" role="alert">
                {saveError}
              </Alert>
            )}

            <Card variant="outlined">
              <CardContent>
                <Stack spacing={2}>
                  <Box>
                    <Typography
                      variant="h6"
                      component="h3"
                      sx={{ fontWeight: 700, mb: 0.5 }}
                    >
                      What I&rsquo;m Looking For
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Select disability programs and services you care about. On
                      the search page, colleges known to have them are ranked
                      first without hiding other colleges whose info may be
                      missing.
                    </Typography>
                  </Box>
                  <FormGroup>
                    {LOOKING_FOR_OPTIONS.map((opt) => (
                      <FormControlLabel
                        key={opt.key}
                        control={
                          <Checkbox
                            checked={preferences.lookingFor.includes(opt.key)}
                            disabled={saving}
                            onChange={() => handleToggleLookingFor(opt.key)}
                          />
                        }
                        label={opt.label}
                      />
                    ))}
                  </FormGroup>
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Stack spacing={2}>
                  <Box>
                    <Typography
                      variant="h6"
                      component="h3"
                      sx={{ fontWeight: 700, mb: 0.5 }}
                    >
                      Search Card Details
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Uncheck any detail you don&rsquo;t want shown on search
                      result cards.
                    </Typography>
                  </Box>
                  <FormGroup>
                    {CARD_DETAIL_OPTIONS.map((opt) => (
                      <FormControlLabel
                        key={opt.key}
                        control={
                          <Checkbox
                            checked={
                              !preferences.hiddenCardDetails.includes(opt.key)
                            }
                            disabled={saving}
                            onChange={() => handleToggleCardDetail(opt.key)}
                          />
                        }
                        label={opt.label}
                      />
                    ))}
                  </FormGroup>
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Stack spacing={2.5}>
                  <Typography
                    variant="h6"
                    component="h3"
                    sx={{ fontWeight: 700 }}
                  >
                    Default Search Ranking Order
                  </Typography>
                  <FormControl fullWidth sx={{ maxWidth: 360 }}>
                    <InputLabel htmlFor="default-sort-select" shrink>
                      Default Rank By
                    </InputLabel>
                    <Select
                      native
                      notched
                      label="Default Rank By"
                      inputProps={{ id: "default-sort-select" }}
                      value={preferences.defaultSortBy}
                      disabled={saving}
                      onChange={(e) => handleSortChange(e.target.value)}
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Stack spacing={3}>
                  <Box>
                    <Typography
                      variant="h6"
                      component="h3"
                      sx={{ fontWeight: 700, mb: 0.5 }}
                    >
                      College Page Sections
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Uncheck sections that are not relevant to you to hide them
                      from college pages.
                    </Typography>
                  </Box>

                  {SECTION_GROUPS.map((group, idx) => (
                    <Box key={group.id}>
                      {idx > 0 && <Divider sx={{ mb: 2.5 }} />}
                      <Box
                        component="fieldset"
                        sx={{ border: "none", p: 0, m: 0 }}
                      >
                        <Typography
                          component="legend"
                          variant="subtitle1"
                          sx={{ fontWeight: 700, mb: 1 }}
                        >
                          {group.title}
                        </Typography>
                        <FormGroup>
                          {SECTION_PREFERENCE_OPTIONS.filter(
                            (opt) => opt.group === group.id,
                          ).map((opt) => {
                            const visible = !isHidden(opt.key);
                            return (
                              <FormControlLabel
                                key={opt.key}
                                sx={{ alignItems: "flex-start", mb: 1 }}
                                control={
                                  <Checkbox
                                    checked={visible}
                                    disabled={saving}
                                    onChange={() =>
                                      handleToggleSection(opt.key)
                                    }
                                    sx={{ mt: -0.5 }}
                                  />
                                }
                                label={
                                  <Box>
                                    <Typography
                                      variant="body2"
                                      sx={{ fontWeight: 600 }}
                                    >
                                      {opt.label}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      {opt.description}
                                    </Typography>
                                  </Box>
                                }
                              />
                            );
                          })}
                        </FormGroup>
                      </Box>
                    </Box>
                  ))}

                  <Box>
                    <Button
                      variant="outlined"
                      disabled={saving}
                      onClick={handleResetSettings}
                    >
                      Reset to defaults
                    </Button>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Box>

        {/* TAB 3: ACCOUNT & SIGN OUT */}
        <Box
          role="tabpanel"
          id="account-tabpanel-security"
          aria-labelledby="account-tab-security"
          hidden={activeTab !== "security"}
        >
          <Card variant="outlined">
            <CardContent>
              <Stack spacing={2.5}>
                <Typography
                  variant="h5"
                  component="h2"
                  sx={{ fontWeight: 700 }}
                >
                  Account &amp; Sign Out
                </Typography>
                {session.user?.email && (
                  <Typography variant="body1">
                    <strong>Email:</strong> {session.user.email}
                  </Typography>
                )}
                <Stack direction="row" spacing={2} flexWrap="wrap">
                  <Button
                    variant="outlined"
                    component={NextLink}
                    href="/forgot-password"
                  >
                    Reset Password
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    component={NextLink}
                    href="/logout"
                  >
                    Go to Sign Out Page
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Stack>
    </Container>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress aria-label="Loading account" />
        </Box>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
