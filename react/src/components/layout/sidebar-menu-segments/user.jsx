import useHasPermission from "../../../hooks/useHasPermission";

export default function UserMenuSegment({
  currentPath = "",
  handleNavigation,
}) {
   const { hasPermission } = useHasPermission();

  const canSeePermissions = hasPermission("permissions.list");
  const canSeeRoles = hasPermission("roles.list");
  const canSeeUsers = hasPermission("users.list");

  if (!canSeePermissions && !canSeeRoles && !canSeeUsers) {
    return null;
  }
  return (
    <>
      <nav className="sidebar-nav" id="menu-right-mini-2" data-simplebar>
        <ul className="sidebar-menu" id="sidebarnav">
          <li className="nav-small-cap">
            <span className="hide-menu">User Management</span>
          </li>
          {canSeePermissions && (
            <li className="sidebar-item">
              <a
                className={`sidebar-link 
                      ${["permissions"].includes(currentPath)
                    ? "active"
                    : ""
                  }`}
                onClick={handleNavigation("/permissions")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="Permissions"
              >
                <iconify-icon
                  icon="solar:lock-keyhole-linear"
                  class="fs-7"
                ></iconify-icon>
                <span className="icon-small"></span>
                Permissions
              </a>
            </li>
          )}
          {canSeeRoles && (
            <li className="sidebar-item">
              <a
                className={`sidebar-link 
                      ${["roles", "createRole"].includes(currentPath)
                    ? "active"
                    : ""
                  }`}
                onClick={handleNavigation("/roles")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="Roles"
              >
                <iconify-icon
                  icon="solar:shield-user-linear"
                  class="fs-7"
                ></iconify-icon>
                <span className="icon-small"></span>
                Roles
              </a>
            </li>
          )}
          {canSeeUsers && (
            <li className="sidebar-item">
              <a
                className={`sidebar-link 
                      ${["users"].includes(currentPath) ? "active" : ""
                  }`}
                onClick={handleNavigation("/users")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="User"
              >
                <iconify-icon
                  icon="solar:user-plus-linear"
                  class="fs-7"
                ></iconify-icon>
                <span className="icon-small"></span>
                User
              </a>
            </li>
          )}
        </ul>
      </nav>
      ;
    </>
  );
}
