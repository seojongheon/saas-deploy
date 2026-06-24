"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useNotes } from '@/src/presentation/hooks/useNotes';
import { SideNavBar } from '@/src/presentation/components/common/SideNavBar';
import { NoteListItem } from '@/src/presentation/components/note/NoteListItem';
import { FormattingToolbar } from '@/src/presentation/components/note/FormattingToolbar';
import { TagEditor } from '@/src/presentation/components/note/TagEditor';
import { NewNoteModal } from '@/src/presentation/components/note/NewNoteModal';
import Link from 'next/link';

export default function NotePage() {
  const router = useRouter();
  const {
    notes,
    selectedNote,
    setSelectedNote,
    searchQuery,
    setSearchQuery,
    createNote,
    updateNote,
    deleteNote,
    loading,
    error,
    plan,
  } = useNotes();

  // 모달 상태
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 에디터 임시 상태
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  // 선택된 노트 변경 시 임시 상태 초기화
  useEffect(() => {
    if (selectedNote) {
      setEditTitle(selectedNote.title);
      setEditContent(selectedNote.content);
      setEditTags(selectedNote.tags || []);
    } else {
      setEditTitle('');
      setEditContent('');
      setEditTags([]);
    }
    setShowMoreMenu(false);
  }, [selectedNote]);

  // 노트 저장 핸들러
  const handleSave = async () => {
    if (!selectedNote || isSaving) return;
    setIsSaving(true);
    try {
      await updateNote(selectedNote.id, {
        title: editTitle,
        content: editContent,
        tags: editTags,
      });
      alert('노트가 성공적으로 저장되었습니다.');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // 노트 삭제 핸들러
  const handleDelete = async () => {
    if (!selectedNote) return;
    if (confirm('이 노트를 삭제하시겠습니까?')) {
      try {
        await deleteNote(selectedNote.id);
        setShowMoreMenu(false);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // 새 노트 생성 핸들러 (모달 onSubmit에 바인딩)
  const handleCreateNote = async (title: string, content: string, folder: string) => {
    try {
      await createNote(title, content, folder, []);
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 태그 추가
  const handleAddTag = (tag: string) => {
    if (!editTags.includes(tag)) {
      setEditTags((prev) => [...prev, tag]);
    }
  };

  // 태그 삭제
  const handleRemoveTag = (tagToRemove: string) => {
    setEditTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  // 시간 포맷팅
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateLabel = (date: Date) => {
    const today = new Date();
    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
    
    if (isToday) {
      return formatTime(date);
    }
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-surface-container-low">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="font-label-md text-label-md text-on-surface-variant">노트 서랍 여는 중...</span>
        </div>
      </div>
    );
  }

  const isFreePlan = plan === 'FREE';

  return (
    <div className="bg-surface-container-low text-on-surface h-screen w-full flex overflow-hidden antialiased">
      {/* SideNavBar (Shared Component) */}
      <SideNavBar onNewNoteClick={() => !isFreePlan && setIsModalOpen(true)} userPlan={plan} />

      {/* Main Content Area */}
      <main className="flex-grow flex overflow-hidden bg-surface-container-low">
        {isFreePlan ? (
          // Pro/Enterprise 결제가 안된 무료 요금제 유저를 위한 권한 잠금 화면
          <div className="flex-grow flex items-center justify-center p-6 animate-fade-in">
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-8 md:p-12 max-w-[520px] w-full text-center flex flex-col items-center shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              {/* Lock Icon */}
              <div className="mb-6 rounded-full bg-primary-container p-4 flex items-center justify-center">
                <span className="material-symbols-outlined text-[48px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  lock
                </span>
              </div>
              
              {/* Headers */}
              <h2 className="font-headline-lg text-headline-lg text-on-surface mb-3">노트 서비스 권한이 없습니다</h2>
              <p className="font-body-md text-body-md text-secondary mb-8 leading-relaxed">
                CloudNote의 노트 작성, 편집 및 보관함 기능은 **Pro 또는 Enterprise 플랜** 결제가 완료된 정식 구독 멤버십 회원님만 사용하실 수 있습니다. 
                지금 업그레이드하고 아이디어를 무제한으로 정리해 보세요!
              </p>

              {/* Action Buttons */}
              <div className="w-full flex flex-col gap-3">
                <Link
                  href="/payment"
                  className="w-full bg-primary text-on-primary rounded-lg py-3.5 px-6 font-label-md text-label-md font-bold hover:bg-surface-tint transition-colors active:scale-95 duration-200 text-center"
                >
                  구독 및 결제하러 가기
                </Link>
                <Link
                  href="/dashboard"
                  className="w-full bg-transparent border border-outline-variant text-on-surface rounded-lg py-3.5 px-6 font-label-md text-label-md hover:bg-surface-container-low transition-colors active:scale-95 duration-200 text-center"
                >
                  대시보드로 돌아가기
                </Link>
              </div>
            </div>
          </div>
        ) : (
          // 결제가 완료된 유료 유저용 정상 노트 편집 인터페이스
          <>
            {/* Left Column: Note List */}
            <aside className="w-full md:w-[30%] md:min-w-[320px] max-w-sm border-r border-outline-variant bg-surface-container-lowest flex flex-col h-full z-0 relative shadow-[4px_0_24px_rgba(15,23,42,0.02)]">
              {/* Header & Actions */}
              <div className="p-5 border-b border-outline-variant shrink-0 bg-surface-container-lowest/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-headline-md text-headline-md font-bold text-on-surface">내 노트</h2>
                  <button
                    aria-label="새 노트 작성"
                    onClick={() => setIsModalOpen(true)}
                    className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">add</span>
                  </button>
                </div>
                
                {/* Search Bar */}
                <div className="relative w-full">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[20px]">
                    search
                  </span>
                  <input
                    className="w-full bg-surface-container border-none rounded-lg pl-10 pr-4 py-2 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all placeholder:text-outline"
                    placeholder="노트 검색..."
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* List Items */}
              <div className="flex-1 overflow-y-auto">
                <ul className="flex flex-col">
                  {notes.length === 0 ? (
                    <div className="p-8 text-center text-on-surface-variant font-body-md">
                      검색된 노트가 없습니다.
                    </div>
                  ) : (
                    notes.map((note) => (
                      <NoteListItem
                        key={note.id}
                        note={note}
                        isActive={selectedNote?.id === note.id}
                        onClick={() => setSelectedNote(note)}
                        formatDateLabel={formatDateLabel}
                      />
                    ))
                  )}
                </ul>
              </div>
            </aside>

            {/* Right Column: Note Editor Canvas */}
            <section className="hidden md:flex flex-1 flex-col bg-surface-container-lowest relative z-0">
              {selectedNote ? (
                <>
                  {/* Editor Top Bar */}
                  <div className="h-16 border-b border-outline-variant/50 flex items-center justify-between px-6 shrink-0 bg-surface-container-lowest">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-surface-container rounded-md font-label-sm text-label-sm text-on-surface-variant border border-outline-variant/30 flex items-center gap-1 cursor-pointer hover:bg-surface-container-high transition-colors">
                        <span className="material-symbols-outlined text-[14px]">folder</span>
                        {selectedNote.folderName || '기본 폴더 (내 노트)'}
                      </span>
                      <span className="font-label-sm text-label-sm text-outline">
                        마지막 수정: {selectedNote.updatedAt.toLocaleString('ko-KR')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 relative">
                      <button
                        onClick={() => alert('공유 기능은 현재 데모 모드입니다.')}
                        className="w-9 h-9 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
                        title="공유"
                      >
                        <span className="material-symbols-outlined text-[20px]">share</span>
                      </button>
                      <button
                        onClick={() => setShowMoreMenu((prev) => !prev)}
                        className="w-9 h-9 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
                        title="옵션"
                      >
                        <span className="material-symbols-outlined text-[20px]">more_vert</span>
                      </button>
                      
                      {/* Dropdown More Menu */}
                      {showMoreMenu && (
                        <div className="absolute right-12 top-10 bg-white border border-outline-variant/40 rounded-lg shadow-lg z-20 py-1 w-32 animate-fade-in">
                          <button
                            onClick={handleDelete}
                            className="w-full text-left px-4 py-2 text-error hover:bg-error-container hover:text-on-error-container font-label-sm text-label-sm transition-colors flex items-center gap-2 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                            삭제하기
                          </button>
                        </div>
                      )}

                      <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="ml-2 px-4 py-1.5 bg-primary-container text-on-primary-container font-label-md text-label-md font-bold rounded-lg hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                      >
                        {isSaving ? '저장 중...' : '저장'}
                      </button>
                    </div>
                  </div>

                  {/* Formatting Toolbar */}
                  <FormattingToolbar />

                  {/* Editor Canvas */}
                  <div className="flex-1 overflow-y-auto p-8 lg:p-12 pb-32">
                    <div className="max-w-3xl mx-auto flex flex-col h-full">
                      {/* Title Input */}
                      <input
                        className="w-full font-headline-xl text-headline-xl font-bold text-on-surface border-none outline-none focus:ring-0 bg-transparent placeholder:text-outline-variant mb-4 p-0"
                        placeholder="노트 제목을 입력하세요..."
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                      />
                      
                      {/* Tags */}
                      <TagEditor
                        tags={editTags}
                        onAddTag={handleAddTag}
                        onRemoveTag={handleRemoveTag}
                      />

                      {/* Body Content */}
                      <textarea
                        className="w-full flex-1 font-body-lg text-body-lg text-on-surface resize-none border-none outline-none focus:ring-0 bg-transparent placeholder:text-outline-variant p-0 leading-relaxed min-h-[300px]"
                        placeholder="내용을 입력하세요..."
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant p-8">
                  <span className="material-symbols-outlined text-outline text-6xl mb-4">edit_document</span>
                  <h3 className="font-headline-md text-headline-md font-bold mb-1">선택된 노트 없음</h3>
                  <p className="font-body-md text-body-md text-outline">목록에서 노트를 선택하거나 새 노트를 생성하세요.</p>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* New Note Modal (Overlay) */}
      <NewNoteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateNote}
      />
    </div>
  );
}
