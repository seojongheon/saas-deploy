import React from "react";

interface FormattingToolbarProps {
  onActionClick?: (action: string) => void;
}

export function FormattingToolbar({ onActionClick }: FormattingToolbarProps) {
  const handleAction = (action: string) => {
    if (onActionClick) {
      onActionClick(action);
    } else {
      alert(` 서식 적용 기능('${action}')은 현재 데모 모드입니다.`);
    }
  };

  return (
    <div className="px-6 py-2 border-b border-outline-variant/30 flex items-center gap-1 shrink-0 bg-surface-bright overflow-x-auto no-scrollbar">
      <button
        onClick={() => handleAction("h1")}
        className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        title="제목 1"
      >
        <span className="material-symbols-outlined text-[20px]">format_h1</span>
      </button>
      <button
        onClick={() => handleAction("h2")}
        className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        title="제목 2"
      >
        <span className="material-symbols-outlined text-[20px]">format_h2</span>
      </button>
      <div className="w-px h-4 bg-outline-variant mx-1"></div>
      <button
        onClick={() => handleAction("bold")}
        className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        title="굵게"
      >
        <span className="material-symbols-outlined text-[20px]">format_bold</span>
      </button>
      <button
        onClick={() => handleAction("italic")}
        className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        title="기울임"
      >
        <span className="material-symbols-outlined text-[20px]">format_italic</span>
      </button>
      <button
        onClick={() => handleAction("strikethrough")}
        className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        title="취소선"
      >
        <span className="material-symbols-outlined text-[20px]">format_strikethrough</span>
      </button>
      <div className="w-px h-4 bg-outline-variant mx-1"></div>
      <button
        onClick={() => handleAction("bullet")}
        className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        title="글머리 기호 목록"
      >
        <span className="material-symbols-outlined text-[20px]">format_list_bulleted</span>
      </button>
      <button
        onClick={() => handleAction("number")}
        className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        title="번호 매기기 목록"
      >
        <span className="material-symbols-outlined text-[20px]">format_list_numbered</span>
      </button>
      <button
        onClick={() => handleAction("checklist")}
        className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        title="할 일 목록"
      >
        <span className="material-symbols-outlined text-[20px]">checklist</span>
      </button>
    </div>
  );
}
