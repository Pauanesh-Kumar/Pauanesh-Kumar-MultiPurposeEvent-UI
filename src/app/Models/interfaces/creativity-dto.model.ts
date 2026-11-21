import { PoemData, PoemStatus } from './creativity.data';

export interface PoemDto extends PoemData {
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

export type CreatePoemDto = PoemData;
export type ModifyPoemDto = PoemData;
export type { PoemStatus };
