import { Box } from "@mui/material";

/** The look of the small buttons on a college card, which fit on one line */
export const cardButton = {
  fontSize: "0.875rem",
  px: 0.75,
  py: 0.4,
  minWidth: { xs: 44, sm: 0 },
  minHeight: { xs: 44, sm: 0 },
  "& .MuiButton-startIcon": { ml: 0, mr: { xs: 0, sm: 0.5 } },
};

/** Words that phones leave out, beside an icon. The button needs its own label. */
export const WideOnly = ({ children }: { children: React.ReactNode }) => (
  <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
    {children}
  </Box>
);
