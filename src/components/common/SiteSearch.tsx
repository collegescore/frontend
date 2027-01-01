"use client";

import { useRouter } from "next/navigation";
import { UniversitySearch } from "./UniversitySearch";
import { FEATURE_FLAGS } from "@/config/flag";
import { useCollegeSearch } from "@/lib/useCollegeSearch";

interface SiteSearchProps {
  width?: string | number;
  margin?: string | number;
  size?: "small" | "medium";
  /** Runs when a college or a search is chosen */
  onDone?: () => void;
}

/** Finds a college: choosing one opens its page, and Return shows every match. */
export default function SiteSearch({ onDone, ...look }: SiteSearchProps) {
  const router = useRouter();
  const search = useCollegeSearch();

  return (
    <UniversitySearch
      {...look}
      onSelect={(college) => {
        if (!college) return;
        router.push(`/colleges/${college.slug}`);
        onDone?.();
      }}
      onSearch={
        FEATURE_FLAGS.isSearchEnabled
          ? (text) => {
              search(text);
              onDone?.();
            }
          : undefined
      }
    />
  );
}
