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
