/* All functions that call the FastAPI backend */
import type { CollegeDetails } from "@/lib/collegeDetails";
import type {
  AccessRequest,
  CollegeAccessStatus,
  CollegeUpdate,
  ReviewChoice,
  ReviewToApprove,
} from "@/types/admin";
import type { Answer } from "@/types/review_qa";
import type {
  IdentityVisibility,
  MyReviewItem,
  ReviewVisibility,
} from "@/types/review_entry";
import type { SavedCollege } from "@/types/college";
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

/** Headers for requests that need a signed-in person */
const signedInHeaders = async () => {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session) {
    throw new Error("User session not found. Please sign in again.");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.access_token}`,
  };
};

export const submitReview = async (answers: Answer) => {
  const response = await fetch(`${API_BASE_URL}/v0/reviews`, {
    method: "POST",
    headers: await signedInHeaders(),
    body: JSON.stringify({ answers: normalizeAnswers(answers) }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to submit review");
    throw new Error(message);
  }

  return response.json();
};

export const addEmail = async (email: string, targetCollege?: string) => {
  const payload: { email: string; target_college?: string } = { email };
  if (targetCollege && targetCollege.trim()) {
    payload.target_college = targetCollege.trim();
  }
  const response = await fetch(`${API_BASE_URL}/v0/emails`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to add email");
    throw new Error(message);
  }

  return response.json();
};

/** Fetch lightweight college metadata (slug, name, city, state) for page <title>/description */
export const getCollegeMeta = async (slug: string) => {
  const response = await fetch(`${API_BASE_URL}/v0/colleges/${slug}/meta`, {
    next: { revalidate: 300 },
  });

  if (response.status === 404) {
    // Fallback if running against an older backend without /meta
    return getCollege(slug);
  }

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      `Failed to fetch college metadata for slug: ${slug}`,
    );
    throw new Error(message);
  }

  return response.json();
};

/** Fetch college details by slug */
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

/** Leave out filters that are not set */
const toFilterQuery = (
  params: Record<string, string | number | boolean | null>,
) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.append(key, value.toString());
  });
  return query;
};

/** Search colleges with dynamic filters */
export const filterColleges = async (
  params: Record<string, string | number | boolean | null>,
) => {
  const query = toFilterQuery(params);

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

/** How many colleges match the filters, on every page together */
export const getFilteredCollegesCount = async (
  params: Record<string, string | number | boolean | null>,
): Promise<number> => {
  const response = await fetch(
    `${API_BASE_URL}/v0/colleges/filter/count?${toFilterQuery(params)}`,
  );
  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Failed to count the colleges"),
    );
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

/** A failed request, with its HTTP status */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** A request that needs someone signed in */
const signedInRequest = async (path: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_BASE_URL}/v0${path}`, {
    ...options,
    headers: await signedInHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new ApiError(
      response.status,
      await getErrorMessage(response, "The request failed"),
    );
  }
  return response;
};

/** Reviews with written answers: those waiting, or those already decided */
export const getReviewsToApprove = async (
  decided: boolean,
): Promise<ReviewToApprove[]> =>
  (await signedInRequest(`/admin/reviews?decided=${decided}`)).json();

/** Publish the chosen answers, and hide the review's other written answers */
export const decideReview = async (id: string, choice: ReviewChoice) => {
  await signedInRequest(`/admin/reviews/${encodeURIComponent(id)}`, {
    method: "POST",
    body: JSON.stringify(choice),
  });
};

const collegePath = (slug: string) => `/colleges/${encodeURIComponent(slug)}`;

/** Whether the signed-in person can update a college */
export const getCollegeAccess = async (
  slug: string,
): Promise<CollegeAccessStatus> => {
  const response = await signedInRequest(`${collegePath(slug)}/access`);
  return (await response.json()).status;
};

export const requestCollegeAccess = async (
  slug: string,
  role: string,
  note: string,
): Promise<CollegeAccessStatus> => {
  const response = await signedInRequest(`${collegePath(slug)}/access`, {
    method: "POST",
    body: JSON.stringify({ role, note }),
  });
  return (await response.json()).status;
};

/** Replace everything the college can edit. Empty details are not shown. */
export const updateCollege = async (slug: string, details: CollegeDetails) => {
  await signedInRequest(`${collegePath(slug)}/updates`, {
    method: "POST",
    body: JSON.stringify(details),
  });
};

export const getAccessRequests = async (
  decided: boolean,
): Promise<AccessRequest[]> =>
  (await signedInRequest(`/admin/college-access?decided=${decided}`)).json();

export const decideAccess = async (id: string, approve: boolean) => {
  await signedInRequest(`/admin/college-access/${encodeURIComponent(id)}`, {
    method: "POST",
    body: JSON.stringify({ approve }),
  });
};

export const getCollegeUpdates = async (): Promise<CollegeUpdate[]> =>
  (await signedInRequest("/admin/college-updates")).json();

export const undoCollegeUpdate = async (id: number) => {
  await signedInRequest(`/admin/college-updates/${id}/undo`, {
    method: "POST",
  });
};

/** Fetch all reviews submitted by the signed-in user */
export const getMyReviews = async (): Promise<MyReviewItem[]> =>
  (await signedInRequest("/me/reviews")).json();

/** The colleges the signed-in person has saved, newest first */
export const getSavedColleges = async (): Promise<SavedCollege[]> =>
  (await signedInRequest("/me/saved-colleges")).json();

export const setCollegeSaved = async (slug: string, saved: boolean) => {
  await signedInRequest(`/me/saved-colleges/${encodeURIComponent(slug)}`, {
    method: saved ? "PUT" : "DELETE",
  });
};

/** Update visibility or identity-sharing settings on one of the user's reviews */
export const updateMyReview = async (
  reviewId: string,
  changes: {
    visibility?: ReviewVisibility;
    share_identities?: boolean;
    disability_visibility?: IdentityVisibility;
    other_identities_visibility?: IdentityVisibility;
  },
): Promise<MyReviewItem> =>
  (
    await signedInRequest(`/me/reviews/${encodeURIComponent(reviewId)}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    })
  ).json();

/** Permanently delete one of the user's reviews */
export const deleteMyReview = async (reviewId: string): Promise<void> => {
  await signedInRequest(`/me/reviews/${encodeURIComponent(reviewId)}`, {
    method: "DELETE",
  });
};
