import React from "react";

interface UsageStatBarProps {
  label: string;
  valueText: string;
  percent: number;
  color: "primary" | "sky" | "purple";
  footerText?: string;
}

export function UsageStatBar({
  label,
  valueText,
  percent,
  color,
  footerText,
}: UsageStatBarProps) {
  // 색상에 따른 Tailwind 클래스 분기
  let barColorClass = "bg-primary-container progress-bar-glow";
  if (color === "sky") {
    barColorClass = "bg-[#0ea5e9]";
  } else if (color === "purple") {
    barColorClass = "bg-[#8b5cf6]";
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-end">
        <span className="font-label-md text-label-md text-on-surface-variant">{label}</span>
        <span className="font-label-md text-label-md font-semibold text-on-surface">
          {valueText}
        </span>
      </div>
      <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColorClass}`}
          style={{ width: `${percent}%` }}
        ></div>
      </div>
      {footerText && (
        <p className="text-xs text-on-surface-variant mt-1 text-right">{footerText}</p>
      )}
    </div>
  );
}
