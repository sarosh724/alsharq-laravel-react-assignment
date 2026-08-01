import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { LoginPage } from "../pages/login";
import { DashboardPage } from "../pages/dashboard";
import ProtectedRoute from "./protectedRoute";
import PermissionRoute from "./permissionRoute";
import AuthRoute from "./authRoutes";
import { NotFound } from "../pages/not_found";
import { Role } from "../pages/roles";
import WebLoader from "../components/webLoader";
import DashboardLayout from "../components/layout/dashboard_layout";
import { User } from "../pages/users";
import Menu from "../pages/menus/menu";
import { Page } from "../pages/pages";
import PublicLayout from "../pages/public/publicLayout";
import PublicHome from "../pages/public/publicHome";
import PublicMenuPages from "../pages/public/publicMenuPages";
import PublicPageView from "../pages/public/publicPageView";
import Permission from "../pages/permissions/permission";

const router = createBrowserRouter([
  // ==========================================
  // PUBLIC WEBSITE
  // ==========================================
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <PublicHome />,
      },
      {
        path: "menu/:slug",
        element: <PublicMenuPages />,
      },
      {
        path: "pages/:slug",
        element: <PublicPageView />,
      },
    ],
  },

  // ==========================================
  // AUTH
  // ==========================================
  {
    path: "/login",
    element: (
      <AuthRoute>
        <WebLoader />
        <LoginPage />
      </AuthRoute>
    ),
  },

  // ==========================================
  // DASHBOARD
  // ==========================================
  {
    element: <DashboardLayout />,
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
        path: "/permissions",
        element: (
          <ProtectedRoute>
            <PermissionRoute permission="permissions.list">
              <Permission />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },

      {
        path: "/roles",
        element: (
          <ProtectedRoute>
            <PermissionRoute permission="roles.list">
              <Role />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },

      {
        path: "/users",
        element: (
          <ProtectedRoute>
            <PermissionRoute permission="users.list">
              <User />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },

      {
        path: "/menus",
        element: (
          <ProtectedRoute>
            <PermissionRoute permission="pages.list">
              <Menu />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },

      {
        path: "/pages",
        element: (
          <ProtectedRoute>
            <PermissionRoute permission="pages.list">
              <Page />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
    ],
  },

  // ==========================================
  // 404
  // ==========================================
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default function Router() {
  return <RouterProvider router={router} />;
}