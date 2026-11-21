export interface JwtPayload {
  exp?: number;
  role?: string;
  name?: string;
  email?: string;
  [key: string]: any;
}
