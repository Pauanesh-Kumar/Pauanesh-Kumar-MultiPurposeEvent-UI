// models/api-error.model.ts
export interface ApiErrorModel {
  Success: boolean;
  Message: string;
  StatusCode: number;
  // Add other fields if your ApiErrorModelDto returns them
}