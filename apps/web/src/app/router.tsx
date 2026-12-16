import { Navigate, createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "../features/auth/components/protected-route";
import { LoginPage } from "../features/auth/pages/login-page";
import { RegisterPage } from "../features/auth/pages/register-page";
import { DashboardPage } from "../features/dashboard/pages/dashboard-page";
import { KnowledgeBaseDetailPage } from "../features/knowledge-bases/pages/knowledge-base-detail-page";
import { NotFoundPage } from "../pages/not-found-page";
import { RootLayout } from "./root-layout";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      // Public routes
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/register",
        element: <RegisterPage />,
      },

      // Protected routes, including the 404 page
      {
        element: <ProtectedRoute />,
        children: [
          {
            index: true,
            element: <Navigate to="/dashboard" replace />,
          },
          {
            path: "/dashboard",
            element: <DashboardPage />,
          },
          {
            path: "/knowledge-bases/:knowledgeBaseId",
            element: <KnowledgeBaseDetailPage />,
          },
          {
            path: "*",
            element: <NotFoundPage />,
          },
        ],
      },
    ],
  },
]);