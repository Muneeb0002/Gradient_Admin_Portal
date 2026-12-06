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



// export const adminApi = {
//   login: async (payload: LoginPayload): Promise<LoginResponse> => {
//     const { data } = await apiClient.post<LoginResponse>('/admin/login', payload);
//     return data;
//   },

//   listAdmins: async (): Promise<AdminListResponse[]> => {
//     const { data } = await apiClient.get<AdminListResponse[] | { admins: AdminUser[] }>(
//       '/admin/list-admins'
//     );
//     return Array.isArray(data) ? data : data.admins ?? [];
//   },

//   createAdmin: async (payload: CreateAdminPayload): Promise<AdminUser> => {
//     const { data } = await apiClient.post<AdminUser>('/admin/create-admin', payload);
//     return data;
//   },

//   deleteAccountByEmail: async (email: string): Promise<void> => {
//     await apiClient.delete(`/admin/delete-admin/${encodeURIComponent(email)}`);
//   },

//   listUsers: async (): Promise<StudentUser[]> => {
//     const { data } = await apiClient.get<StudentUser[] | { users: StudentUser[] }>(
//       '/admin/list-users'
//     );
//     return Array.isArray(data) ? data : data.users ?? [];
//   },

//   listHistory: async (): Promise<ChatHistoryItem[]> => {
//     const { data } = await apiClient.get<
//       ChatHistoryItem[] | { history: ChatHistoryItem[] }
//     >('/admin/list-history');
//     return Array.isArray(data) ? data : data.history ?? [];
//   },

//   broadcastNotification: async (
//     payload: BroadcastPayload
//   ): Promise<BroadcastResponse> => {
//     const { data } = await apiClient.post<BroadcastResponse>(
//       '/admin/broadcast-notification',
//       payload
//     );
//     return data;
//   },
// };
