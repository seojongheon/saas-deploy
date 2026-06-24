import { NoteRepository } from '../../repositories/NoteRepository';
import { Note } from '../../entities/Note';

export class UpdateNote {
  constructor(private noteRepository: NoteRepository) {}

  async execute(noteData: Partial<Note> & { id: string }): Promise<Note> {
    if (!noteData.id) {
      throw new Error('노트 ID는 필수 항목입니다.');
    }
    return await this.noteRepository.updateNote(noteData);
  }
}
