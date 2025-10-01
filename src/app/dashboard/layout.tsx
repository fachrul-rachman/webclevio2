"use client";

import React from "react";
import FloatingChat from "@/components/FloatingChat";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[70vh]">
      {children}
      <FloatingChat />
    </div>
  );
}

