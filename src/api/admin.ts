import { apiClient } from './client';
import type {
  AdminListResponse,
  AdminUser,
  BroadcastPayload,
  BroadcastResponse,
  ChatListResponse,
  CreateAdminPayload,
  DeleteAdminPayload,
  LoginPayload,
  LoginResponse,
  StudentListResponse,
} from '../types';



export const loginUser = async (
  payload: LoginPayload
): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>(
    '/api/users/login',
    payload
  );
  return response.data;
};

export const fetchAdmins = async():Promise<AdminListResponse> =>{
  const response = await apiClient.get<AdminListResponse>('/api/admin/list-admins');
  return response.data; 
}

export const fetchUsers = async(): Promise<StudentListResponse>=>{
  const response = await apiClient.get<StudentListResponse>('/api/admin/list-users');
  return response.data;
}

export const fetchChatHistory = async(): Promise<ChatListResponse>=>{
  const response = await apiClient.get<ChatListResponse>('/api/admin/list-history');
  return response.data;
}

export const createAdmin = async (
  payload: CreateAdminPayload
): Promise<AdminUser> => {
  const response = await apiClient.post<AdminUser>(
    '/api/admin/create-admin',
    payload
  );
  return response.data;
};

export const deleteAdmin = async (
  payload: DeleteAdminPayload
): Promise<{ message?: string }> => {
  const response = await apiClient.delete<{ message?: string }>(
    `/api/admin/delete-admin/${encodeURIComponent(payload.email)}`,
    { data: payload }
  );
  return response.data;
};

export const broadcastNotification = async (
  payload: BroadcastPayload
): Promise<BroadcastResponse> => {
  const response = await apiClient.post<BroadcastResponse>(
    '/api/admin/broadcast-notification',
    payload
  );
  return response.data;
};
