export type Reaction = 'Like' | 'Love' | 'Angry' | 'Wow' | 'Proud' | 'JayHind' | 'Sorrow';

export interface PublicCreativity {
  id: number;
  authorId: number;
  authorName: string;
  type: string;
  title: string;
  content: string;
  category: string | null;
  mediaUrl: string | null;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  liked: boolean;
  reaction: Reaction | null;
  reactionCounts: Partial<Record<Reaction, number>>;
}

export interface PublicComment {
  id: number;
  name: string;
  content: string;
  createdAt: string;
  parentId: number | null;
}
