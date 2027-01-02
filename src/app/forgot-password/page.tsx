import type { Metadata } from "next";
import ForgotPassword from "@/components/auth/ForgotPassword";

export const metadata: Metadata = {
  title: "Forgot Your Password - CollegeAlly",
};

export default function ForgotPasswordPage() {
  return <ForgotPassword />;
}
