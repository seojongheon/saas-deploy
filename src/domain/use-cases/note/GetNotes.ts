import { NoteRepository } from '../../repositories/NoteRepository';
import { Note } from '../../entities/Note';

export class GetNotes {
  constructor(private noteRepository: NoteRepository) {}

  async execute(userId: string): Promise<Note[]> {
    if (!userId) {
      throw new Error('유저 ID가 유효하지 않습니다.');
    }
    return await this.noteRepository.getNotes(userId);
  }
}
