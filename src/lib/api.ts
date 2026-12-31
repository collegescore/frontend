/* All functions that call the FastAPI backend */
import type { Answer } from "@/types/review_qa";
import { supabase } from "./supabaseClient";
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

/** Convert answers to a format suitable for backend submission */
const normalizeAnswers = (answers: Answer) =>
  Object.fromEntries(
    Object.entries(answers)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => {
        if (value instanceof Date) {
          return [key, value.toISOString()];
        }
        return [key, value];
      }),
  );

/** Extract error message from a failed response */
const getErrorMessage = async (
  response: Response,
  fallbackMessage: string,
): Promise<string> => {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const errorData = await response.json().catch(() => null);
    return errorData?.detail || fallbackMessage;
  }

  const errorText = await response.text();
  return errorText || fallbackMessage;
};

export const submitReview = async (answers: Answer) => {
  // Require authenticated Supabase session for review submission
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session) {
    throw new Error("User session not found. Please sign in again.");
  }

  const token = session.access_token;

  const response = await fetch(`${API_BASE_URL}/v0/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ answers: normalizeAnswers(answers) }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to submit review");
    throw new Error(message);
  }

  return response.json();
};

export const addEmail = async (email: string) => {
  const response = await fetch(`${API_BASE_URL}/v0/emails`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to add email");
    throw new Error(message);
  }

  return response.json();
};

/** Fetch college details by slug for dynamic metadata generation */
export const getCollege = async (slug: string) => {
  const response = await fetch(`${API_BASE_URL}/v0/colleges/${slug}`);

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      `Failed to fetch college details for slug: ${slug}`,
    );
    throw new Error(message);
  }

  return response.json();
};

/** Fetch multiple colleges by slug for side-by-side comparison */
export const compareColleges = async (slugs: string[]) => {
  if (slugs.length === 0) return [];
  const query = new URLSearchParams({ slugs: slugs.join(",") });
  const response = await fetch(
    `${API_BASE_URL}/v0/colleges/compare?${query.toString()}`,
  );

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Failed to load colleges for comparison",
    );
    throw new Error(message);
  }

  return response.json();
};

/** Fetch reviews for a specific college by slug */
export const getCollegeReviews = async (slug: string, limit = 1000) => {
  const query = new URLSearchParams({
    page: "1",
    limit: String(limit),
  });
  const response = await fetch(
    `${API_BASE_URL}/v0/colleges/${slug}/reviews?${query.toString()}`,
  );

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      `Failed to fetch college reviews for slug: ${slug}`,
    );
    throw new Error(message);
  }

  return response.json();
};

/** Search colleges with dynamic filters */
export const filterColleges = async (
  params: Record<string, string | number | boolean | null>,
) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== null &&
      value !== undefined &&
      value !== "" &&
      value !== 0 &&
      value !== false
    ) {
      query.append(key, value.toString());
    }
  });

  const response = await fetch(
    `${API_BASE_URL}/v0/colleges/filter?${query.toString()}`,
  );

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Failed to filter colleges with the provided criteria",
    );
    throw new Error(message);
  }

  return response.json();
};

export const searchColleges = async (q: string) => {
  const response = await fetch(
    `${API_BASE_URL}/v0/colleges/search?q=${encodeURIComponent(q)}`,
  );

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Failed to search colleges",
    );
    throw new Error(message);
  }

  return response.json();
};
