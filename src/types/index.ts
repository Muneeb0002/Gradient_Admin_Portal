export interface AdminUser {
  id?: string;
  _id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  createdAt?: string;
}

export interface StudentUser {
  id?: string;
  _id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  username?: string;
  email: string;
  createdAt?: string;
}

export interface ChatHistoryItem {
  id?: string;
  _id?: string;
  username: string;
  mode: string;
  marks?: number | string | null;
  query: string;
  answer: string;
  createdAt: string;
}

export interface CreateAdminPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface BroadcastPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface BroadcastResponse {
  savedCount: number;
  successCount: number;
  failureCount: number;
  message?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  admin?: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
}
