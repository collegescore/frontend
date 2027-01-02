import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved Colleges - CollegeAlly",
  description: "The colleges you have saved on CollegeAlly.",
};

export default function SavedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
