"use client";

import { Database, Radio } from "lucide-react";
import type { DataSource } from "@/lib/types";

export function DataSourceChip({
  source,
  dark = false,
}: {
  source: DataSource;
  dark?: boolean;
}) {
  const isMcp = source === "mcp";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium border ${
        isMcp
          ? dark
            ? "bg-[#2E7D5B]/25 text-[#a7f0cf] border-[#2E7D5B]/60"
            : "bg-[#E6F4EE] text-[#1E5C41] border-[#9CD4BA]"
          : dark
          ? "bg-[#3B2F2A] text-[#FFF1E6] border-[#635048]"
          : "bg-[#FFF1E6] text-[#5C534F] border-[#E6CDBD]"
      }`}
      title={
        isMcp
          ? "Loaded live from configured Swiggy MCP (read-only / cart only)."
          : "Swiggy MCP not configured; showing fictional sample data."
      }
    >
      {isMcp ? (
        <Radio className="w-3 h-3 shrink-0" aria-hidden="true" />
      ) : (
        <Database className="w-3 h-3 shrink-0" aria-hidden="true" />
      )}
      {isMcp ? "Data: Swiggy MCP" : "Data: sample"}
    </span>
  );
}
