import type { Metadata } from "next";
import LoginView from "@/components/auth/LoginView";

export const metadata: Metadata = {
  title: "Sign In - College Score",
  description: "Sign in to College Score to review your college.",
};

export default function LoginPage() {
  return <LoginView />;
}
