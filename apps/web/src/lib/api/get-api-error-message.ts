import axios from 'axios';

type ApiErrorResponse = {
  message?: string | string[];
};

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join(', ');
    }

    if (message) {
      return message;
    }

    if (!error.response) {
      return 'Could not connect to the API. Check your connection and try again.';
    }
  }

  return 'Something went wrong. Please try again.';
}