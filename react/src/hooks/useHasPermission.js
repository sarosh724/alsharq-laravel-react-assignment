import { useSelector } from "react-redux";
import { useMemo } from "react";

export default function useHasPermission() {
  const permissions = useSelector((state) => state.authState?.permissions) ?? [];

  const slugs = useMemo(() => permissions.map((p) => p.slug), [permissions]);

  const hasPermission = (slug) => slugs.includes(slug);

  const hasAnyPermission = (slugsToCheck = []) =>
    slugsToCheck.some((slug) => slugs.includes(slug));

  const hasAllPermissions = (slugsToCheck = []) =>
    slugsToCheck.every((slug) => slugs.includes(slug));

  return { slugs, hasPermission, hasAnyPermission, hasAllPermissions };
}