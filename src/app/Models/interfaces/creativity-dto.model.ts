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

export type CreateCreativityDto = CreativityData;
export type ModifyCreativityDto = CreativityData;
export type { CreativityStatus };
