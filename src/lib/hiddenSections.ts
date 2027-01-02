const KEY = "hiddenCollegeSections";

/** The college page sections that this person hid. Only their browser knows. */
export const getHiddenSections = (): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((name) => typeof name === "string")
      : [];
  } catch {
    return []; // Some browsers block storage
  }
};

export const saveHiddenSections = (names: string[]) => {
  try {
    if (names.length > 0) localStorage.setItem(KEY, JSON.stringify(names));
    else localStorage.removeItem(KEY);
  } catch {
    // The choice still works until the page is closed
  }
};
