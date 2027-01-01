import { useEffect, useRef, useState } from "react";
import { getCollege } from "@/lib/api";
import type { College } from "@/types/college";

/**
 * Loads the full record of each college once, keyed by slug.
 * A college is missing while it loads, and null if it could not be loaded.
 */
export function useColleges(slugs: string[]) {
  const [loaded, setLoaded] = useState<Record<string, College | null>>({});
  const requested = useRef(new Set<string>());
  const key = slugs.join(",");

  useEffect(() => {
    for (const slug of key.split(",")) {
      if (!slug || requested.current.has(slug)) continue;
      requested.current.add(slug);
      const save = (college: College | null) =>
        setLoaded((prev) => ({ ...prev, [slug]: college }));
      getCollege(slug)
        .then(save)
        .catch(() => save(null));
    }
  }, [key]);

  return loaded;
}
