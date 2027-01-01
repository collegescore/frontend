// This file defines the TypeScript interface for the search filters used in the college search functionality.
export interface SearchFilters {
  sort_by: string;
  state: string;
  min_safety: number;
  min_inclusivity: number;
}
