import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account - CollegeAlly",
  description:
    "Manage your reviews, customize which college sections are shown, and manage your CollegeAlly account.",
};

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
