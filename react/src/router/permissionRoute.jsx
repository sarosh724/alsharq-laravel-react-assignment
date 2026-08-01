import { Navigate } from "react-router-dom";
import useHasPermission from "../hooks/useHasPermission";

export default function PermissionRoute({ permission, permissions, children }) {
  const { hasPermission, hasAnyPermission } = useHasPermission();

  const allowed = permission
    ? hasPermission(permission)
    : permissions
    ? hasAnyPermission(permissions)
    : true;

  if (!allowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}