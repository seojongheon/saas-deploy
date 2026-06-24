import { NoteRepository } from '../../repositories/NoteRepository';
import { Note } from '../../entities/Note';

export class CreateNote {
  constructor(private noteRepository: NoteRepository) {}

  async execute(noteData: {
    userId: string;
    title: string;
    content: string;
    folderName?: string | null;
    tags?: string[];
  }): Promise<Note> {
    if (!noteData.title) {
      throw new Error('노트 제목을 입력해야 합니다.');
    }
    return await this.noteRepository.createNote(noteData);
  }
}
