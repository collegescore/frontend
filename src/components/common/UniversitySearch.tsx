"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Autocomplete,
  TextField,
  Box,
  Typography,
  CircularProgress,
} from "@mui/material";
import { College } from "../../types/college";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import { V0_COLLEGES } from "@/lib/V0Colleges";
import { FEATURE_FLAGS } from "@/config/flag";
import { searchColleges } from "@/lib/api";
import debounce from "lodash/debounce";

// The API sends this many at most, so a full list may not be all of them
const MAX_OPTIONS = 10;
const SEE_ALL: College = {
  id: 0,
  slug: "see-all",
  name: "",
  city: "",
  state: "",
};

interface UniversitySearchProps {
  onSelect?: (college: College | null) => void;
  // Return was pressed without choosing a college from the list
  onSearch?: (text: string) => void;
  // width of search bar is adjustable, parent component can decide how wide the search bar should be.
  width?: string | number;
  // allow for a default value to be passed in, for example in the review form if the user has already
  // selected a college from the search page and we want to pre-fill the search bar with their selected
  // college. This should be a College object or null (if no college is selected) rather than just a
  // string slug, so that the search bar can display the college name properly instead of just showing the slug.
  value?: College | null;
  // Accessibility (used by the review form): when the search box is under a
  // visible question, pass that question's id so the input is named by it,
  // instead of the separate "Search for a college..." label. This stops the
  // question from being read several times.
  labelledBy?: string;
  describedBy?: string; // e.g. the error message id
  required?: boolean;
  invalid?: boolean;
  // Space around the search box (default keeps the old 2rem gap)
  margin?: string | number;
  size?: "small" | "medium";
}

export const UniversitySearch = ({
  onSelect,
  onSearch,
  width = "100%",
  value: controlledValue = null,
  labelledBy,
  describedBy,
  required,
  invalid,
  margin = "2rem auto",
  size = "medium",
}: UniversitySearchProps) => {
  const [options, setOptions] = useState<College[]>(
    FEATURE_FLAGS.allowSearchAllSchools ? [] : V0_COLLEGES,
  );
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [open, setOpen] = useState(false);
  // Only the arrow keys count, not a mouse that happens to be over the list
  const choseWithKeys = useRef(false);

  const handleKeyDown = (
    event: React.KeyboardEvent & { defaultMuiPrevented?: boolean },
  ) => {
    const text = inputValue.trim();
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    if (!onSearch || !text || (open && choseWithKeys.current)) return;
    event.preventDefault();
    event.defaultMuiPrevented = true;
    setOpen(false);
    onSearch(text);
  };

  // Memoized debounced search to avoid unnecessary re-renders and API calls
  const performDatabaseCollegeSearch = useMemo(
    () =>
      debounce(async (query: string) => {
        setLoading(true);
        try {
          const results = await searchColleges(query);
          setOptions(results);
        } catch (error) {
          console.error("Search failed:", error);
          setOptions([]);
        } finally {
          setLoading(false);
        }
      }, 400),
    [],
  );

  useEffect(() => {
    // Only search the full database if flag is enabled
    if (FEATURE_FLAGS.allowSearchAllSchools) {
      if (inputValue.trim().length > 0) {
        performDatabaseCollegeSearch(inputValue);
      } else {
        setOptions([]);
        setLoading(false);
      }
    }
  }, [inputValue, performDatabaseCollegeSearch]);

  const hasMore =
    !!onSearch &&
    FEATURE_FLAGS.allowSearchAllSchools &&
    options.length >= MAX_OPTIONS;

  return (
    <Box sx={{ width: width, margin }}>
      <Autocomplete
        // Determine source based on flag
        options={
          !FEATURE_FLAGS.allowSearchAllSchools
            ? V0_COLLEGES
            : hasMore
              ? [SEE_ALL, ...options]
              : options
        }
        size={size}
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => {
          choseWithKeys.current = false;
          setOpen(false);
        }}
        onHighlightChange={(_event, option, reason) => {
          choseWithKeys.current = !!option && reason === "keyboard";
        }}
        onKeyDown={handleKeyDown}
        loading={loading}
        loadingText="Searching colleges..."
        value={controlledValue}
        inputValue={inputValue}
        onInputChange={(_event, newInputValue) => {
          setInputValue(newInputValue);
        }}
        onChange={(_event, newValue) => {
          if (newValue === SEE_ALL) {
            onSearch?.(inputValue.trim());
          } else if (onSelect) {
            onSelect(newValue);
          }
        }}
        // Choosing "See all" leaves the typed text as it is
        getOptionLabel={(option) =>
          option === SEE_ALL ? inputValue : option.name || ""
        }
        isOptionEqualToValue={(option, value) => option.slug === value?.slug}
        noOptionsText={
          FEATURE_FLAGS.allowSearchAllSchools
            ? inputValue.length > 0
              ? "No schools found"
              : "Type to search schools..."
            : "No matches found in our list"
        }
        // If we are searching the backend, we disable MUI's local filter
        filterOptions={
          FEATURE_FLAGS.allowSearchAllSchools
            ? (x) => x
            : (options, { inputValue }) => {
                // Every word has to match, in any order
                const words = inputValue.toLowerCase().split(/\s+/);
                return options.filter((college) => {
                  const text =
                    `${college.name} ${college.city} ${college.state}`.toLowerCase();
                  return words.every((word) => text.includes(word));
                });
              }
        }
        renderOption={(props, option) => {
          const { key, ...optionProps } = props;
          if (option === SEE_ALL) {
            return (
              <li key="see-all" {...optionProps}>
                <Box>
                  <Typography sx={{ fontWeight: 600, color: "primary.main" }}>
                    See all matches for “{inputValue.trim()}”
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Only {MAX_OPTIONS} are listed here. You can also press
                    Return.
                  </Typography>
                </Box>
              </li>
            );
          }
          return (
            // Use slug as the key if id is null or undefined
            <li key={option.id || option.slug} {...optionProps}>
              <Box>
                <Typography variant="body1">{option.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {option.city}, {option.state}
                </Typography>
              </Box>
            </li>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={
              size === "small"
                ? "Find a college"
                : "Search by name, state or website"
            }
            error={invalid}
            inputProps={{
              ...params.inputProps,
              enterKeyHint: onSearch ? "search" : undefined,
              // ONE name for the input: the question above it (review form),
              // or this label when the search box is used on its own
              ...(labelledBy
                ? { "aria-labelledby": labelledBy }
                : {
                    "aria-label":
                      "Search for a college by name, city, state or website",
                  }),
              "aria-describedby": describedBy,
              "aria-required": required || undefined,
              "aria-invalid": invalid || undefined,
            }}
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                // this is for the magnifying glass search icon
                <InputAdornment position="start">
                  <SearchIcon color="action" aria-hidden="true" />
                </InputAdornment>
              ),
              endAdornment: (
                <React.Fragment>
                  {loading ? (
                    <CircularProgress
                      color="inherit"
                      size={20}
                      aria-hidden="true"
                    />
                  ) : null}
                  {params.InputProps.endAdornment}
                </React.Fragment>
              ),
            }}
          />
        )}
      />
    </Box>
  );
};
