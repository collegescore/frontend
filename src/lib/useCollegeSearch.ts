import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { searchColleges } from "./api";

/**
 * For a search sent with Return: opens the college's page if it is the only
 * match. Otherwise calls showAll, which shows every match.
 */
export function useCollegeSearch(showAll: (text: string) => void) {
  const router = useRouter();
  return useCallback(
    async (text: string) => {
      const matches = await searchColleges(text).catch(() => []);
      if (matches.length === 1) router.push(`/colleges/${matches[0].slug}`);
      else showAll(text);
    },
    [router, showAll],
  );
}
