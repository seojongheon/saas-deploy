import { Note } from '@/src/domain/entities/Note';
import { NoteDto } from '../dto/NoteDto';

export class NoteMapper {
  static toEntity(dto: NoteDto): Note {
    return {
      id: dto.id,
      userId: dto.user_id,
      title: dto.title,
      content: dto.content,
      folderName: dto.folder_name,
      tags: dto.tags || [],
      isArchived: dto.is_archived,
      createdAt: new Date(dto.created_at),
      updatedAt: new Date(dto.updated_at),
    };
  }

  static toDto(entity: Partial<Note>): Partial<NoteDto> {
    const dto: any = {};
    if (entity.id !== undefined) dto.id = entity.id;
    if (entity.userId !== undefined) dto.user_id = entity.userId;
    if (entity.title !== undefined) dto.title = entity.title;
    if (entity.content !== undefined) dto.content = entity.content;
    if (entity.folderName !== undefined) dto.folder_name = entity.folderName;
    if (entity.tags !== undefined) dto.tags = entity.tags;
    if (entity.isArchived !== undefined) dto.is_archived = entity.isArchived;
    return dto;
  }
}
