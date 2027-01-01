/** Whether Google or Supabase sent the person back with an error in the address. */
export const returnedWithError = () =>
  [window.location.hash, window.location.search].some((part) =>
    new URLSearchParams(part.slice(1)).has("error"),
  );
