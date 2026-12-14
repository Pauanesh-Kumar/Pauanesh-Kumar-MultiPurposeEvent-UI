import { CreativityData, CreativityStatus } from './creativity.data';

export interface CreativityDto extends CreativityData {
  id: number;
  authorId: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiEnvelope<T> {
  Success: boolean;
  Data: T;
  Message: string;
}

export interface CommentSentiment {
  id: number;
  name: string;
  content: string;
  createdAt: string;
  label: 'Positive' | 'Neutral' | 'Negative' | null;
  confidence: number | null;
}

export type AiStatus = 'Available' | 'NotConfigured' | 'ModelNotTrained' | 'RateLimited' | 'Unavailable';

export interface CreativityFeedbackSummary {
  creativityId: number;
  title: string;
  totalReactions: number;
  totalComments: number;
  reactionCounts: Record<string, number>;
  positiveReactions: number;
  negativeReactions: number;
  emotionalReactions: number;
  reactionSentiment: 'None' | 'Positive' | 'Negative' | 'Emotional';
  aiStatus: AiStatus;
  aiSentimentCounts: Record<string, number>;
  aiOverallSentiment: string | null;
  pendingComments: number;
  comments: CommentSentiment[];
}

export type CreateCreativityDto = CreativityData;
export type ModifyCreativityDto = CreativityData;
export type { CreativityStatus };
