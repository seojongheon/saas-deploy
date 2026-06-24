import { useState, useEffect } from 'react';
import { createClient } from '@/src/data/api/supabase/client';
import { NoteRepositoryImpl } from '@/src/data/repositories/NoteRepositoryImpl';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';
import { GetNotes } from '@/src/domain/use-cases/note/GetNotes';
import { CreateNote } from '@/src/domain/use-cases/note/CreateNote';
import { UpdateNote } from '@/src/domain/use-cases/note/UpdateNote';
import { DeleteNote } from '@/src/domain/use-cases/note/DeleteNote';
import { Note } from '@/src/domain/entities/Note';

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [plan, setPlan] = useState<'FREE' | 'PRO' | 'ENTERPRISE'>('FREE');

  const supabase = createClient();
  const repository = new NoteRepositoryImpl(supabase);
  const getNotesUseCase = new GetNotes(repository);
  const createNoteUseCase = new CreateNote(repository);
  const updateNoteUseCase = new UpdateNote(repository);
  const deleteNoteUseCase = new DeleteNote(repository);

  // 세션 로드 및 결제 구독 상태(Pro/Enterprise) 검증
  useEffect(() => {
    const fetchUserAndNotes = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          throw new Error('인증 정보가 만료되었습니다. 다시 로그인해주세요.');
        }
        setUserId(user.id);

        // 1. 유저의 구독 요금제 정보 획득 및 검증
        const dashboardRepo = new DashboardRepositoryImpl(supabase);
        const subscription = await dashboardRepo.getSubscription(user.id);
        const userPlan = subscription.plan;
        setPlan(userPlan);

        // 2. 유료 요금제 결제가 완료되지 않은 경우 (FREE 플랜이거나 활성화 상태가 아님)
        if (userPlan === 'FREE' || subscription.status !== 'ACTIVE') {
          setError('노트 서비스를 이용하려면 Pro 또는 Enterprise 플랜 결제가 필요합니다.');
          setLoading(false);
          return;
        }

        // 3. 결제가 확인된 회원만 노트 조회 진행
        const list = await getNotesUseCase.execute(user.id);
        setNotes(list);
        if (list.length > 0) {
          setSelectedNote(list[0]);
        }
      } catch (err: any) {
        setError(err.message || '노트를 로드하지 못했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndNotes();
  }, []);

  // 권한 에러 가드 검사
  const checkNotePermission = () => {
    if (plan === 'FREE') {
      throw new Error('노트 작성 및 수정 권한이 없습니다. 유료 플랜 결제를 완료해 주세요.');
    }
  };

  // 노트 생성
  const handleCreateNote = async (title: string, content: string, folderName?: string, tags?: string[]) => {
    if (!userId) return;
    checkNotePermission();
    setLoading(true);
    try {
      const newNote = await createNoteUseCase.execute({
        userId,
        title,
        content,
        folderName: folderName || '기본 폴더 (내 노트)',
        tags: tags || [],
      });
      setNotes((prev) => [newNote, ...prev]);
      setSelectedNote(newNote);
      return newNote;
    } catch (err: any) {
      setError(err.message || '노트 생성 실패');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 노트 업데이트
  const handleUpdateNote = async (id: string, updates: Partial<Note>) => {
    checkNotePermission();
    try {
      const updated = await updateNoteUseCase.execute({
        ...updates,
        id,
      });

      setNotes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, ...updated } : n))
      );

      if (selectedNote && selectedNote.id === id) {
        setSelectedNote((prev) => (prev ? { ...prev, ...updated } : null));
      }
      return updated;
    } catch (err: any) {
      setError(err.message || '노트 저장 실패');
      throw err;
    }
  };

  // 노트 삭제
  const handleDeleteNote = async (id: string) => {
    checkNotePermission();
    setLoading(true);
    try {
      await deleteNoteUseCase.execute(id);
      const remaining = notes.filter((n) => n.id !== id);
      setNotes(remaining);

      if (selectedNote && selectedNote.id === id) {
        setSelectedNote(remaining.length > 0 ? remaining[0] : null);
      }
    } catch (err: any) {
      setError(err.message || '노트 삭제 실패');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 검색어로 노트를 필터링
  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return {
    notes: filteredNotes,
    allNotesCount: notes.length,
    selectedNote,
    setSelectedNote,
    searchQuery,
    setSearchQuery,
    createNote: handleCreateNote,
    updateNote: handleUpdateNote,
    deleteNote: handleDeleteNote,
    loading,
    error,
    plan,
    clearError: () => setError(null),
  };
}
