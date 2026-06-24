import { describe, it, expect, vi } from 'vitest';
import { NoteRepository } from '@/src/domain/repositories/NoteRepository';
import { CreateNote } from '@/src/domain/use-cases/note/CreateNote';
import { Note } from '@/src/domain/entities/Note';

describe('CreateNote Use Case', () => {
  it('should create a note with given data', async () => {
    const mockNote: Note = {
      id: 'note-123',
      userId: 'user-123',
      title: '새 프로젝트',
      content: '내용입니다.',
      tags: ['업무'],
      isArchived: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockNoteRepository: NoteRepository = {
      getNotes: vi.fn(),
      getNoteById: vi.fn(),
      createNote: vi.fn().mockResolvedValue(mockNote),
      updateNote: vi.fn(),
      deleteNote: vi.fn(),
    };

    const createNote = new CreateNote(mockNoteRepository);

    const result = await createNote.execute({
      userId: 'user-123',
      title: '새 프로젝트',
      content: '내용입니다.',
      tags: ['업무'],
    });

    expect(result.id).toBe('note-123');
    expect(result.title).toBe('새 프로젝트');
    expect(mockNoteRepository.createNote).toHaveBeenCalledWith({
      userId: 'user-123',
      title: '새 프로젝트',
      content: '내용입니다.',
      tags: ['업무'],
    });
  });

  it('should throw an error if title is empty', async () => {
    const mockNoteRepository: NoteRepository = {
      getNotes: vi.fn(),
      getNoteById: vi.fn(),
      createNote: vi.fn(),
      updateNote: vi.fn(),
      deleteNote: vi.fn(),
    };

    const createNote = new CreateNote(mockNoteRepository);

    await expect(
      createNote.execute({
        userId: 'user-123',
        title: '',
        content: '내용',
      })
    ).rejects.toThrow('노트 제목을 입력해야 합니다.');
  });
});
