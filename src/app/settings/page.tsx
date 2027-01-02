import type { Metadata } from "next";
import SettingsView from "@/components/settings/SettingsView";

export const metadata: Metadata = {
  title: "Settings - CollegeAlly",
  description: "Choose what you see on CollegeAlly.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
