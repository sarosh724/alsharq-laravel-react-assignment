export default function UserMenuSegment({
  currentPath = "",
  handleNavigation,
}) {
  return (
    <>
      <nav className="sidebar-nav" id="menu-right-mini-2" data-simplebar>
        <ul className="sidebar-menu" id="sidebarnav">
          <li className="nav-small-cap">
            <span className="hide-menu">User Management</span>
          </li>
          <li className="sidebar-item">
            <li className="sidebar-item">
              <a
                className={`sidebar-link 
                      ${
                        ["roles", "createRole"].includes(currentPath)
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
            <li className="sidebar-item">
              <a
                className={`sidebar-link 
                      ${
                        ["create-user"].includes(currentPath) ? "active" : ""
                      }`}
                onClick={handleNavigation("/createEmplcreate-useryee")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="Create USer"
              >
                <iconify-icon
                  icon="solar:user-plus-linear"
                  class="fs-7"
                ></iconify-icon>
                <span className="icon-small"></span>
                Create User
              </a>
            </li>
            <li className="sidebar-item">
              <a
                className={`sidebar-link 
                      ${
                        ["users", "viwe-user"].includes(currentPath)
                          ? "active"
                          : ""
                      }`}
                onClick={handleNavigation("/users")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="All Users Listing"
              >
                <iconify-icon
                  icon="solar:user-check-linear"
                  class="fs-7"
                ></iconify-icon>
                <span className="icon-small"></span>
                Users
              </a>
            </li>
          </li>
        </ul>
      </nav>
      ;
    </>
  );
}
