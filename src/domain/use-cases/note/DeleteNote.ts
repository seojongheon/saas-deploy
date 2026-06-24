import { NoteRepository } from '../../repositories/NoteRepository';

export class DeleteNote {
  constructor(private noteRepository: NoteRepository) {}

  async execute(id: string): Promise<void> {
    if (!id) {
      throw new Error('노트 ID는 필수 항목입니다.');
    }
    await this.noteRepository.deleteNote(id);
  }
}
