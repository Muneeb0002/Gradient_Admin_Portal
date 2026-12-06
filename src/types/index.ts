export interface AdminUser {
  id?: string;
  _id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  createdAt?: string;
}

export interface AdminListResponse{
    success: string;
    total: number;
    data: AdminUser[] 
}

export interface StudentUser {
  id?: string;
  _id?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  createdAt?: string;
}

export interface StudentListResponse{
    success: string;
    total: number;
    data: StudentUser[] 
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

export interface ChatListResponse{
    success: string;
    total: number;
    data: ChatHistoryItem[]
}

export interface CreateAdminPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  createdBy: string;
  createdByPass: string;
}

export interface DeleteAdminPayload {
  createdBy: string;
  createdByPass: string;
  email: string;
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
  success?: boolean | string;
  token?: string;
  message?: string;
  admin?: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
  user?: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
}
