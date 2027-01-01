import { Button, Stack } from "@mui/material";

interface WaitingToggleProps {
  decided: boolean;
  onChange: (decided: boolean) => void;
}

/** Switches between what is waiting and what is already decided. */
export default function WaitingToggle({
  decided,
  onChange,
}: WaitingToggleProps) {
  return (
    <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
      {[false, true].map((value) => (
        <Button
          key={String(value)}
          variant={decided === value ? "contained" : "outlined"}
          aria-pressed={decided === value}
          onClick={() => onChange(value)}
        >
          {value ? "Already decided" : "Waiting"}
        </Button>
      ))}
    </Stack>
  );
}
