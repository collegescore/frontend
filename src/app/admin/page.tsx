import type { Metadata } from "next";
import ReviewApproval from "@/components/admin/ReviewApproval";

export const metadata: Metadata = {
  title: "Approve Reviews - CollegeAlly",
  robots: { index: false },
};

export default function AdminPage() {
  return <ReviewApproval />;
}
