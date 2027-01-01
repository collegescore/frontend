import type { Metadata } from "next";
import ResetPassword from "@/components/auth/ResetPassword";

export const metadata: Metadata = {
  title: "Choose a New Password - College Score",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return <ResetPassword />;
}
