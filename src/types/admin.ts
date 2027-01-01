import type { CollegeDetails } from "@/lib/collegeDetails";

export type WrittenAnswer =
  | "experience"
  | "accommodations"
  | "challenges"
  | "positive"
  | "groups"
  | "identity";

/** A review with written answers. It never says who wrote it. */
export interface ReviewToApprove {
  id: string;
  college_slug: string;
  created_at?: string | null;
  relationship?: string | null;
  answers: { answer: WrittenAnswer; texts: string[]; shown: boolean }[];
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
}
