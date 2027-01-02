import type { Metadata } from "next";
import LoginView from "@/components/auth/LoginView";

export const metadata: Metadata = {
  title: "Sign In - CollegeAlly",
  description: "Sign in to CollegeAlly to review your college.",
};

export default function LoginPage() {
  return <LoginView />;
}
