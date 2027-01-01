import {
  Alert,
  Box,
  Button,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import SignInPanel from "@/components/auth/SignInPanel";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";
import TextLink from "@/components/common/TextLink";
import { supabase } from "@/lib/supabaseClient";

const PAGES = [
  { href: "/admin", name: "Reviews" },
  { href: "/admin/colleges", name: "College updates" },
];

interface AdminPageProps {
  title: string;
  path: string;
  state: "loading" | "signed-out" | "forbidden" | "failed" | "ready";
  announcement: string;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRetry: () => void;
  children: React.ReactNode;
}

/** The frame of every administrator page. Shows the children once data is ready. */
export default function AdminPage({
  title,
  path,
  state,
  announcement,
  headingRef,
  onRetry,
  children,
}: AdminPageProps) {
  if (state === "signed-out") {
    return <SignInPanel title="Sign in as an administrator" />;
  }
  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <ScreenReaderAnnouncement message={announcement} />
      <Box component="nav" aria-label="Administrator pages" sx={{ mb: 3 }}>
        <Stack direction="row" spacing={3}>
          {PAGES.map(({ href, name }) =>
            href === path ? (
              <Typography key={href} aria-current="page" fontWeight={700}>
                {name}
              </Typography>
            ) : (
              <TextLink key={href} href={href}>
                {name}
              </TextLink>
            ),
          )}
        </Stack>
      </Box>
      <Typography
        ref={headingRef}
        tabIndex={-1}
        variant="h3"
        component="h1"
        sx={{ fontWeight: 700, mb: 2 }}
      >
        {title}
      </Typography>

      {state === "loading" && <Box role="status">Loading...</Box>}
      {state === "forbidden" && (
        <Alert severity="error">
          This page is only for College Score administrators. You are signed in
          with an account that is not one.{" "}
          <Button
            color="inherit"
            sx={{ textDecoration: "underline" }}
            onClick={() => supabase.auth.signOut()}
          >
            Sign out
          </Button>
        </Alert>
      )}
      {state === "failed" && (
        <Alert severity="error">
          This page could not be loaded.{" "}
          <Button
            color="inherit"
            sx={{ textDecoration: "underline" }}
            onClick={onRetry}
          >
            Try again
          </Button>
        </Alert>
      )}
      {state === "ready" && children}
    </Container>
  );
}
