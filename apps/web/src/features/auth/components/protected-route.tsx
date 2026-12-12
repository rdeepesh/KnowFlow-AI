import axios from 'axios';
import { Navigate, Outlet } from 'react-router-dom';
import { useCurrentUser } from '../hooks/use-auth';
import { sessionHint } from '../session-hint';

export function ProtectedRoute() {
  const { data: user, isPending, isError, error, refetch } = useCurrentUser();

  if (isPending) {
    return <main className="p-8">Checking your session…</main>;
  }

  if (isError) {
    const isUnauthorized =
      axios.isAxiosError(error) && error.response?.status === 401;

    if (isUnauthorized) {
      sessionHint.clear();
      return <Navigate to="/login" replace />;
    }

    return (
      <main className="p-8">
        <p>Could not verify your session.</p>
        <button onClick={() => void refetch()}>Try again</button>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}