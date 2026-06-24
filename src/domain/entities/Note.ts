export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  folderName?: string | null;
  tags: string[];
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}
