import { Outlet } from 'react-router-dom';
import { SessionExpiryListener } from '../features/auth/components/session-expiry-listener';
import { GlobalLoader } from '../components/ui/global-loader';
import { AppHeader } from '../components/layout/app-header';

export function RootLayout() {
  return (
    <>
      <SessionExpiryListener />
      <AppHeader />
      <GlobalLoader />
      <Outlet />
    </>
  );
}