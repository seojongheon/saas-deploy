import React, { useState } from "react";

interface TagEditorProps {
  tags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
}

export function TagEditor({ tags, onAddTag, onRemoveTag }: TagEditorProps) {
  const [tagInput, setTagInput] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      onAddTag(tagInput.trim());
      setTagInput("");
    }
  };

  return (
    <div className="flex gap-2 mb-8 items-center flex-wrap">
      <span className="material-symbols-outlined text-outline text-[18px]">sell</span>
      {tags.map((tag) => (
        <span
          key={tag}
          onClick={() => onRemoveTag(tag)}
          className="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm cursor-pointer hover:bg-error-container hover:text-on-error-container border border-transparent hover:border-error/25 transition-colors select-none"
          title="태그 클릭 시 삭제"
        >
          {tag} ×
        </span>
      ))}
      <input
        className="bg-transparent border-none text-sm text-on-surface font-body-md focus:ring-0 p-0 w-24 placeholder:text-outline-variant"
        placeholder="태그 입력..."
        type="text"
        value={tagInput}
        onChange={(e) => setTagInput(e.target.value)}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
