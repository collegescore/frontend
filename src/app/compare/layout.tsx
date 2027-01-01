import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare Colleges - College Score",
  description:
    "Compare colleges side by side, including accessibility, disability support, and campus facts.",
};

export default function CompareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
