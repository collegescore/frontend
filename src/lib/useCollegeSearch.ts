import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { SearchFilters } from "@/types/search_filters";
import { filterColleges, searchColleges } from "./api";

/**
 * For a search sent with Return: opens the college's page if it is the only
 * match. Otherwise calls showAll, which shows every match. With filters, only
 * the colleges that fit them count.
 */
export function useCollegeSearch(
  showAll: (text: string) => void,
  filters?: SearchFilters,
) {
  const router = useRouter();
  return useCallback(
    async (text: string) => {
      const matches = await (
        filters
          ? filterColleges({ ...filters, q: text, page: 1, limit: 2 })
          : searchColleges(text)
      ).catch(() => []);
      if (matches.length === 1) router.push(`/colleges/${matches[0].slug}`);
      else showAll(text);
    },
    [router, showAll, filters],
  );
}
