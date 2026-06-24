import React, { useState, useEffect } from "react";

interface NewNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, content: string, folder: string) => Promise<void> | void;
}

export function NewNoteModal({ isOpen, onClose, onSubmit }: NewNoteModalProps) {
  const [title, setTitle] = useState("");
  const [folder, setFolder] = useState("기본 폴더 (내 노트)");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 모달이 열릴 때 상태 초기화
  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setFolder("기본 폴더 (내 노트)");
      setContent("");
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert("제목을 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(title, content, folder);
      onClose();
    } catch (error) {
      console.error("Failed to create note:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      aria-labelledby="modal-title"
      aria-modal="true"
      className="fixed inset-0 bg-on-surface/30 z-50 flex justify-center items-center backdrop-blur-sm transition-opacity duration-200 animate-fade-in"
      role="dialog"
    >
      {/* Modal Panel */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest w-[90%] max-w-lg rounded-2xl shadow-[0_24px_48px_rgba(15,23,42,0.12)] p-6 md:p-8 flex flex-col gap-6 border border-outline-variant/20"
      >
        <div className="flex justify-between items-center">
          <h3 className="font-headline-md text-headline-md font-bold text-on-surface" id="modal-title">
            새 노트 작성
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-on-surface-variant hover:text-on-surface transition-colors p-1 rounded-full hover:bg-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {/* Title Field */}
          <div>
            <label className="sr-only" htmlFor="note-title">제목</label>
            <input
              className="w-full border-none border-b-2 border-surface-container hover:border-outline focus:border-primary bg-transparent font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg font-bold text-on-surface px-0 py-2 focus:ring-0 transition-colors placeholder:text-outline-variant"
              id="note-title"
              placeholder="노트 제목"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Category/Folder Selection */}
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-outline-variant">folder_open</span>
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="border-none bg-surface-container-low rounded-lg font-body-md text-body-md text-on-surface py-2 pl-3 pr-8 focus:ring-2 focus:ring-primary-container cursor-pointer"
            >
              <option value="기본 폴더 (내 노트)">기본 폴더 (내 노트)</option>
              <option value="업무/기획">업무/기획</option>
              <option value="개인 아이디어">개인 아이디어</option>
              <option value="회의록">회의록</option>
            </select>
          </div>

          {/* Content Preview/Draft */}
          <div>
            <label className="sr-only" htmlFor="note-content">내용</label>
            <textarea
              className="w-full bg-surface-container-low rounded-xl border border-transparent focus:border-primary-container focus:ring-0 font-body-md text-body-md text-on-surface p-4 resize-none placeholder:text-outline-variant"
              id="note-content"
              placeholder="내용을 입력하세요..."
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg font-label-md text-label-md font-bold text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
            disabled={isSubmitting}
          >
            취소
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg font-label-md text-label-md font-bold bg-primary-container text-on-primary-container hover:opacity-90 shadow-sm transition-all cursor-pointer disabled:opacity-50"
            disabled={isSubmitting}
          >
            {isSubmitting ? "저장 중..." : "저장 및 열기"}
          </button>
        </div>
      </form>
    </div>
  );
}
