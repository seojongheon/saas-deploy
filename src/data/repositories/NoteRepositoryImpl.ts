import { SupabaseClient } from '@supabase/supabase-js';
import { NoteRepository } from '@/src/domain/repositories/NoteRepository';
import { Note } from '@/src/domain/entities/Note';
import { NoteDto } from '../dto/NoteDto';
import { NoteMapper } from '../mappers/NoteMapper';

export class NoteRepositoryImpl implements NoteRepository {
  constructor(private supabase: SupabaseClient) {}

  async getNotes(userId: string): Promise<Note[]> {
    const { data, error } = await this.supabase
      .from('note')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`노트 목록 조회 실패: ${error.message}`);
    }

    return (data as NoteDto[]).map(NoteMapper.toEntity);
  }

  async getNoteById(id: string): Promise<Note | null> {
    const { data, error } = await this.supabase
      .from('note')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(`노트 상세 조회 실패: ${error.message}`);
    }

    if (!data) return null;

    return NoteMapper.toEntity(data as NoteDto);
  }

  async createNote(note: Partial<Note>): Promise<Note> {
    const noteDtoInput = NoteMapper.toDto(note);

    const { data, error } = await this.supabase
      .from('note')
      .insert(noteDtoInput)
      .select()
      .single();

    if (error) {
      throw new Error(`노트 생성 실패: ${error.message}`);
    }

    return NoteMapper.toEntity(data as NoteDto);
  }

  async updateNote(note: Partial<Note> & { id: string }): Promise<Note> {
    const noteDtoInput = NoteMapper.toDto(note);

    const { data, error } = await this.supabase
      .from('note')
      .update(noteDtoInput)
      .eq('id', note.id)
      .select()
      .single();

    if (error) {
      throw new Error(`노트 수정 실패: ${error.message}`);
    }

    return NoteMapper.toEntity(data as NoteDto);
  }

  async deleteNote(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('note')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`노트 삭제 실패: ${error.message}`);
    }
  }
}
