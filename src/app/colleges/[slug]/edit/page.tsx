"use client";

import { use } from "react";
import EditCollege from "@/components/college/EditCollege";

export default function EditCollegePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <EditCollege slug={decodeURIComponent(use(params).slug)} />;
}
