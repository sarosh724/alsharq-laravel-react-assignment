import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { LoginPage } from "../pages/login";
import { DashboardPage } from "../pages/dashboard";
import ProtectedRoute from "./protectedRoute";
import AuthRoute from "./authRoutes";
import { NotFound } from "../pages/not_found";
import { Role } from "../pages/roles";
import WebLoader from '../components/webLoader';
import DashboardLayout from '../components/layout/dashboard_layout'

const router = createBrowserRouter([
  {
    path: "/",
    children: [
      {
        index: true,
        element: (
          <AuthRoute>
            <WebLoader />
            <LoginPage />
          </AuthRoute>
        ),
      },
      {
        path: "/login",
        element: (
          <AuthRoute>
            <WebLoader />
            <LoginPage />
          </AuthRoute>
        ),
      },
      {
        path: "/",
        element: <DashboardLayout />, // Use DashboardLayout for protected routes
        children: [
          {
            path: "/dashboard",
            element: (
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            ),
          },
          {
            path: "/roles",
            element: (
              <ProtectedRoute>
                <Role />
              </ProtectedRoute>
            ),
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default function Router() {
  return <RouterProvider router={router} />;
}
