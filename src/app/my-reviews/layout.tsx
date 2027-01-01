import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Reviews - College Score",
  description:
    "Manage sharing preferences or delete reviews you have submitted on College Score.",
};

export default function MyReviewsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
