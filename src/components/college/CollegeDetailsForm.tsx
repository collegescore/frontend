import { useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
} from "@mui/material";
import { ApiError, updateCollege } from "@/lib/api";
import { DETAILS, type CollegeDetails } from "@/lib/collegeDetails";

type Values = Record<string, string | boolean>;

const toValues = (info: CollegeDetails): Values =>
  Object.fromEntries(
    DETAILS.map(({ key, type }) => {
      const value = info[key];
      if (type === "yes") return [key, !!value];
      return [key, Array.isArray(value) ? value.join("\n") : `${value ?? ""}`];
    }),
  );

const toDetails = (values: Values): CollegeDetails =>
  Object.fromEntries(
    DETAILS.map(({ key, type }) => {
      const value = values[key];
      if (type !== "lines") return [key, value];
      const lines = `${value}`.split("\n").map((line) => line.trim());
      return [key, lines.filter(Boolean)];
    }),
  );

interface CollegeDetailsFormProps {
  slug: string;
  info: CollegeDetails;
  onSaved: () => void;
}

export default function CollegeDetailsForm({
  slug,
  info,
  onSaved,
}: CollegeDetailsFormProps) {
  const [values, setValues] = useState(() => toValues(info));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const change = (key: string, value: string | boolean) =>
    setValues((all) => ({ ...all, [key]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await updateCollege(slug, toDetails(values));
      onSaved();
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      setError(
        status === 422
          ? "Something is too long or not in the right format. Please check the phone, email, and website, and keep each accommodation under 200 characters."
          : status === 403
            ? "Your account can no longer update this college."
            : "Your changes were not saved. Please try again.",
      );
      setSaving(false);
    }
  };

  return (
    <Stack component="form" spacing={3} onSubmit={handleSubmit}>
      {DETAILS.map(({ key, label, type, help }) =>
        type === "yes" ? (
          <FormControlLabel
            key={key}
            label={label}
            control={
              <Checkbox
                checked={values[key] === true}
                onChange={(event) => change(key, event.target.checked)}
              />
            }
          />
        ) : (
          <TextField
            key={key}
            id={key}
            label={label}
            helperText={help}
            value={values[key]}
            onChange={(event) => change(key, event.target.value)}
            {...(type === "lines" || type === "text"
              ? { multiline: true, minRows: 3 }
              : { type })}
            slotProps={{
              htmlInput:
                type === "text"
                  ? { maxLength: 3000 }
                  : type === "tel"
                    ? { maxLength: 200 }
                    : {},
            }}
          />
        ),
      )}
      {error && <Alert severity="error">{error}</Alert>}
      <Button type="submit" variant="contained" disabled={saving}>
        {saving ? "Saving..." : "Save and publish"}
      </Button>
    </Stack>
  );
}
