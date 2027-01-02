import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Reviews - CollegeAlly",
  description:
    "Manage sharing preferences or delete reviews you have submitted on CollegeAlly.",
};

export default function MyReviewsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
