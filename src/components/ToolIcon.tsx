import React from "react";

type Props = { nameOrId: string; label?: string };

export default function ToolIcon({ nameOrId, label }: Props) {
  const key = nameOrId.toLowerCase();
  let icon = "🔧";
  if (key.includes("gmail")) icon = "📧";
  else if (key.includes("sheet")) icon = "📊";
  else if (key.includes("drive")) icon = "📂";
  else if (key.includes("calendar")) icon = "📅";
  else if (key.includes("slack")) icon = "💬";
  else if (key.includes("http")) icon = "🌐";

  return (
    <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full border border-black/10 dark:border-white/10">
      <span aria-hidden>{icon}</span>
      <span className="max-w-[10ch] truncate" title={label ?? nameOrId}>{label ?? nameOrId}</span>
    </span>
  );
}

