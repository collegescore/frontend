import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { filterColleges, searchColleges } from "./api";

/** Where the list of matches starts on the search page */
export const RESULTS_HEADING_ID = "college-results";

/**
 * For a search sent with Return: opens the college's page if it is the only
 * match. Otherwise shows every match on the search page. From the search page,
 * only the colleges that fit its filters count, and the filters stay on.
 */
export function useCollegeSearch() {
  const router = useRouter();
  return useCallback(
    async (text: string) => {
      const isSearchPage = window.location.pathname === "/search";
      const params = new URLSearchParams(
        isSearchPage ? window.location.search : "",
      );
      params.set("q", text);
      params.delete("page");
      const matches = await (
        isSearchPage
          ? filterColleges({ ...Object.fromEntries(params), limit: 2 })
          : searchColleges(text)
      ).catch(() => []);
      if (matches.length === 1) {
        router.push(`/colleges/${matches[0].slug}`);
        return;
      }
      router.push(`/search?${params}`, { scroll: !isSearchPage });
      if (isSearchPage) document.getElementById(RESULTS_HEADING_ID)?.focus();
    },
    [router],
  );
}
