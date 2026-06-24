import React from "react";
import { ActivityLog } from "@/src/domain/entities/Dashboard";

interface ActivityLogItemProps {
  log: ActivityLog;
  getActivityIcon: (type: string) => string;
  formatDate: (date: Date) => string;
}

export function ActivityLogItem({ log, getActivityIcon, formatDate }: ActivityLogItemProps) {
  return (
    <div
      key={log.id}
      className="flex items-start gap-4 py-4 border-b border-surface-container-high last:border-0 hover:bg-surface-bright transition-colors px-2 rounded-lg cursor-default"
    >
      <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant flex-shrink-0">
        <span className="material-symbols-outlined">{getActivityIcon(log.activityType)}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-body-md text-body-md text-on-surface truncate">{log.description}</p>
        <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">
          {formatDate(log.createdAt)} {log.createdAt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
      {log.status && (
        <span className="font-label-sm text-label-sm px-2 py-1 bg-surface-container rounded text-on-surface-variant flex-shrink-0">
          {log.status}
        </span>
      )}
    </div>
  );
}
