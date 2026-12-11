import type { User } from '@/types/api';
import { axiosInstance } from '@/services/axiosInstance';

export const authService = {
  getCurrentUser: async (): Promise<User> => {
    const response = await axiosInstance.get<User>('/auth/me');
    return response.data;
  },
};
