import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 60_000,
});

const publicAuthPaths = [
  '/auth/login',
  '/auth/register',
  '/auth/me',
  '/auth/logout',
];

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const requestUrl = error.config?.url ?? '';

      const isPublicAuthRequest = publicAuthPaths.some((path) =>
        requestUrl.endsWith(path),
      );

      if (status === 401 && !isPublicAuthRequest) {
        window.dispatchEvent(new Event('knowflow:session-expired'));
      }
    }

    return Promise.reject(error);
  },
);