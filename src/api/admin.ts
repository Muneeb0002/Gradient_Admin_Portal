import { apiClient } from './client';
import type {
  AdminUser,
  BroadcastPayload,
  BroadcastResponse,
  ChatHistoryItem,
  CreateAdminPayload,
  LoginPayload,
  LoginResponse,
  StudentUser,
} from '../types';

export const adminApi = {
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const { data } = await apiClient.post<LoginResponse>('/admin/login', payload);
    return data;
  },

  listAdmins: async (): Promise<AdminUser[]> => {
    const { data } = await apiClient.get<AdminUser[] | { admins: AdminUser[] }>(
      '/admin/list-admins'
    );
    return Array.isArray(data) ? data : data.admins ?? [];
  },

  createAdmin: async (payload: CreateAdminPayload): Promise<AdminUser> => {
    const { data } = await apiClient.post<AdminUser>('/admin/create-admin', payload);
    return data;
  },

  deleteAccountByEmail: async (email: string): Promise<void> => {
    await apiClient.delete(`/admin/delete-admin/${encodeURIComponent(email)}`);
  },

  listUsers: async (): Promise<StudentUser[]> => {
    const { data } = await apiClient.get<StudentUser[] | { users: StudentUser[] }>(
      '/admin/list-users'
    );
    return Array.isArray(data) ? data : data.users ?? [];
  },

  listHistory: async (): Promise<ChatHistoryItem[]> => {
    const { data } = await apiClient.get<
      ChatHistoryItem[] | { history: ChatHistoryItem[] }
    >('/admin/list-history');
    return Array.isArray(data) ? data : data.history ?? [];
  },

  broadcastNotification: async (
    payload: BroadcastPayload
  ): Promise<BroadcastResponse> => {
    const { data } = await apiClient.post<BroadcastResponse>(
      '/admin/broadcast-notification',
      payload
    );
    return data;
  },
};
