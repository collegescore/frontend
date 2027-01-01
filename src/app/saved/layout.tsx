import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved Colleges - College Score",
  description: "The colleges you have saved on College Score.",
};

export default function SavedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
