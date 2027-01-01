import type { Metadata } from "next";
import CollegeUpdates from "@/components/admin/CollegeUpdates";

export const metadata: Metadata = {
  title: "College Updates - College Score",
  robots: { index: false },
};

export default function AdminCollegesPage() {
  return <CollegeUpdates />;
}
