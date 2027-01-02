import type { Metadata } from "next";
import SettingsView from "@/components/settings/SettingsView";

export const metadata: Metadata = {
  title: "Settings - College Score",
  description: "Choose what you see on College Score.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
