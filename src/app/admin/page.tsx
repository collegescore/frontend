import type { Metadata } from "next";
import ReviewApproval from "@/components/admin/ReviewApproval";

export const metadata: Metadata = {
  title: "Approve Reviews - College Score",
  robots: { index: false },
};

export default function AdminPage() {
  return <ReviewApproval />;
}
