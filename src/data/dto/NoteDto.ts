export interface NoteDto {
  id: string;
  user_id: string;
  title: string;
  content: string;
  folder_name?: string | null;
  tags: string[];
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}
