"use client";

import { Suspense } from "react";
import ApplyContent from "@/components/application/ApplyContent";

export default function ApplyPage() {
  return (
    <Suspense fallback={null}>
      <ApplyContent />
    </Suspense>
  );
}
