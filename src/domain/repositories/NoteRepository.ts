import { Note } from '../entities/Note';

export interface NoteRepository {
  getNotes(userId: string): Promise<Note[]>;
  getNoteById(id: string): Promise<Note | null>;
  createNote(note: Partial<Note>): Promise<Note>;
  updateNote(note: Partial<Note> & { id: string }): Promise<Note>;
  deleteNote(id: string): Promise<void>;
}
