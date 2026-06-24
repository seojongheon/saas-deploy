import React from "react";
import { Note } from "@/src/domain/entities/Note";

interface NoteListItemProps {
  note: Note;
  isActive: boolean;
  onClick: () => void;
  formatDateLabel: (date: Date) => string;
}

export function NoteListItem({
  note,
  isActive,
  onClick,
  formatDateLabel,
}: NoteListItemProps) {
  return (
    <li
      onClick={onClick}
      className={`border-b border-outline-variant/50 cursor-pointer p-4 transition-colors relative list-none ${
        isActive ? "bg-surface-container" : "bg-surface-container-lowest hover:bg-surface-container-low"
      }`}
    >
      {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>}
      <div className="flex justify-between items-start mb-1">
        <h3 className="font-label-md text-label-md font-bold text-on-surface truncate pr-4">
          {note.title || "제목 없음"}
        </h3>
        <span className="font-label-sm text-label-sm text-outline shrink-0">
          {formatDateLabel(note.updatedAt)}
        </span>
      </div>
      <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2 text-sm">
        {note.content || "내용 없음"}
      </p>
      {note.tags && note.tags.length > 0 && (
        <div className="mt-2 flex gap-1 flex-wrap">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm text-[10px]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </li>
  );
}
