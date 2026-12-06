import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  broadcastNotification,
  createAdmin,
  deleteAdmin,
  loginUser,
} from '../api/admin';
import type {
  BroadcastPayload,
  CreateAdminPayload,
  DeleteAdminPayload,
  LoginPayload,
} from '../types';

export const useLogin = () => {
  return useMutation({
    mutationFn: (payload: LoginPayload) => loginUser(payload),
  });
};

export const useCreateAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAdminPayload) => createAdmin(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins', 'list'] });
    },
  });
};

export const useDeleteAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DeleteAdminPayload) => deleteAdmin(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins', 'list'] });
    },
  });
};

export const useBroadcastNotification = () => {
  return useMutation({
    mutationFn: (payload: BroadcastPayload) => broadcastNotification(payload),
  });
};
