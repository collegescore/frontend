import type { Metadata } from "next";
import ResetPassword from "@/components/auth/ResetPassword";

export const metadata: Metadata = {
  title: "Choose a New Password - CollegeAlly",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return <ResetPassword />;
}
