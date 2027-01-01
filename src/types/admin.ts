import type { CollegeDetails } from "@/lib/collegeDetails";

export type WrittenAnswer =
  | "experience"
  | "accommodations"
  | "challenges"
  | "positive"
  | "groups"
  | "identity";

export type HiddenReason = "test" | "offensive" | "other";

/** Which answers to publish, and why the others are hidden */
export interface ReviewChoice {
  show: WrittenAnswer[];
  reason?: HiddenReason;
  note?: string;
}

/** A review with written answers. It never says who wrote it. */
export interface ReviewToApprove {
  id: string;
  college_slug: string;
  created_at?: string | null;
  relationship?: string | null;
  answers: { answer: WrittenAnswer; texts: string[]; shown: boolean }[];
  reason?: HiddenReason | null;
  note?: string | null;
}

export type CollegeAccessStatus = "none" | "pending" | "approved" | "declined";

/** Someone who asked to update a college */
export interface AccessRequest {
  id: string;
  college_slug: string;
  email: string;
  role: string;
  note?: string | null;
  status: CollegeAccessStatus;
  created_at: string;
}

/** One update by a college. Each one is kept, and the latest is shown. */
export interface CollegeUpdate {
  id: number;
  college_slug: string;
  created_at: string;
  data: CollegeDetails;
  is_latest: boolean;
  updated_by?: string | null; // Their email, if they still have an account
  undoes?: number | null; // Set when an administrator undid that update
}
