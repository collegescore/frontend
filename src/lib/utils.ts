/* Utility functions for the frontend */

/** Respects prefers-reduced-motion when scrolling programmatically */
const preferredScrollBehavior = (): ScrollBehavior =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

/** Scrolls the window to the top, respecting reduced-motion preferences */
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: preferredScrollBehavior(),
  });
};

/** Generic function to fetch data from an API and handle loading and error states.
 * @param apiCall - The API call function that returns a promise.
 * @param setSetter - The state setter function to update the data.
 * @param setError - The state setter function to update the error message.
 * @param setLoading - The state setter function to update the loading state.
 * @param errorMessage - The error message to set if the API call fails.
 */
const loadData = <T>(
  apiCall: () => Promise<T>,
  setSetter: (data: T) => void,
  setError: (error: string) => void,
  setLoading: (loading: boolean) => void,
  errorMessage: string,
) => {
  return async () => {
    setLoading(true);
    try {
      const data = await apiCall();
      setSetter(data);
    } catch {
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };
};

export { preferredScrollBehavior, scrollToTop, loadData };
