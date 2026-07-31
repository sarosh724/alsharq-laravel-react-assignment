import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { LoginPage } from "../pages/login";
import { DashboardPage } from "../pages/dashboard";
import ProtectedRoute from "./protectedRoute";
import AuthRoute from "./authRoutes";
import { NotFound } from "../pages/not_found";
import { Role } from "../pages/roles";
import WebLoader from '../components/webLoader';
import DashboardLayout from '../components/layout/dashboard_layout'
import { User } from "../pages/users";
import Menu from "../pages/menus/menu";
import { Page } from "../pages/pages";
import PublicLayout from "../pages/public/publicLayout";
import PublicHome from "../pages/public/publicHome";
import PublicMenuPages from "../pages/public/publicMenuPages";
import PublicPageView from "../pages/public/publicPageView";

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
        path: "/public",
        element: <PublicLayout />,
        children: [
          { index: true, element: <PublicHome /> },
          { path: "menu/:slug", element: <PublicMenuPages /> },
          { path: "pages/:slug", element: <PublicPageView /> },
        ],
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
          {
            path: "/users",
            element: (
              <ProtectedRoute>
                <User />
              </ProtectedRoute>
            ),
          },
          {
            path: "/menus",
            element: (
              <ProtectedRoute>
                <Menu />
              </ProtectedRoute>
            ),
          },
          {
            path: "/pages",
            element: (
              <ProtectedRoute>
                <Page />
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
