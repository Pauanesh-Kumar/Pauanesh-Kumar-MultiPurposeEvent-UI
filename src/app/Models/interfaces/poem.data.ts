export type PoemStatus = 'Public' | 'Private' | 'Draft';
export type CreativityType = 'Poetry' | 'Story' | 'Song' | 'VisualArt' | 'Photography' | 'Other';

export interface PoemData {
  type: CreativityType;
  mediaUrl?: string | null;
  title: string;
  content: string;
  category?: string | null;
  tags?: string | null;
  dedication?: string | null;
  mood?: string | null;
  status: PoemStatus;
}
