import { api } from '../../../lib/api/http';

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
};

export const authApi = {
  async register(data: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<AuthUser> {
    const response = await api.post<AuthUser>('/auth/register', data);
    return response.data;
  },

  async login(data: {
    email: string;
    password: string;
  }): Promise<AuthUser> {
    const response = await api.post<AuthUser>('/auth/login', data);
    return response.data;
  },

  async me(): Promise<AuthUser> {
    const response = await api.get<AuthUser>('/auth/me');
    return response.data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
};