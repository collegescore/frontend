import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Out - CollegeAlly",
  description: "Sign out of your CollegeAlly account.",
};

export default function LogoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
