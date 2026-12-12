const SESSION_HINT_KEY = 'knowflow-session-hint';

export const sessionHint = {
  exists(): boolean {
    return sessionStorage.getItem(SESSION_HINT_KEY) === '1';
  },

  set(): void {
    sessionStorage.setItem(SESSION_HINT_KEY, '1');
  },

  clear(): void {
    sessionStorage.removeItem(SESSION_HINT_KEY);
  },
};