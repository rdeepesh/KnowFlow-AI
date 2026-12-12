import { Outlet } from 'react-router-dom';
import { SessionExpiryListener } from '../features/auth/components/session-expiry-listener';

export function RootLayout() {
  return (
    <>
      <SessionExpiryListener />
      <Outlet />
    </>
  );
}