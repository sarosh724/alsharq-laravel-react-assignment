export default function AccountMenuSegment({ currentPath = "", handleNavigation }) {
  return (
    <>
      <nav className="sidebar-nav" id="menu-right-mini-2" data-simplebar>
        <ul className="sidebar-menu" id="sidebarnav">
          <li className="nav-small-cap">
            <span className="hide-menu">Account Master</span>
          </li>
          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                currentPath === "account" ? "active" : ""
              }`}
              onClick={handleNavigation("/account")}
              aria-expanded="false"
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Acoount Settings"
            >
              <iconify-icon icon="solar:shield-user-line-duotone"></iconify-icon>
              <span className="hide-menu">Account Settings</span>
            </a>
          </li>

          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                currentPath === "shopProfile" ? "active" : ""
              }`}
              onClick={handleNavigation("/shopProfile")}
              aria-expanded="false"
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Shop Profile"
            >
              <iconify-icon icon="solar:shop-minimalistic-linear"></iconify-icon>
              <span className="hide-menu">Shop Profile</span>
            </a>
          </li>
          <li className="sidebar-item">
            <li className="sidebar-item">
              <a
                className={`sidebar-link ${
                  ["branchList", "viewBranch"].includes(currentPath)
                    ? "active"
                    : ""
                }`}
                onClick={handleNavigation("/branchList")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="All Branches Listing"
              >
                <iconify-icon icon="solar:map-point-linear"></iconify-icon>
                Branches
              </a>
            </li>
          </li>
          <li className="nav-small-cap">
            <span className="hide-menu">Settings</span>
          </li>
          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                ["shopSettings"].includes(currentPath) ? "active" : ""
              }`}
              onClick={handleNavigation("/shopSettings")}
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Configure System Settings"
            >
              <iconify-icon icon="solar:settings-minimalistic-linear"></iconify-icon>
              Configure Settings
            </a>
          </li>

          <li className="nav-small-cap">
            <span className="hide-menu">Actions</span>
          </li>
          <li className="sidebar-item">
            <li className="sidebar-item">
              <a
                className={`sidebar-link ${
                  ["notifications"].includes(currentPath) ? "active" : ""
                }`}
                onClick={handleNavigation("/notifications")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="All Notifications Listing"
              >
                <iconify-icon icon="solar:bell-linear"></iconify-icon>
                Notifications
              </a>
            </li>
          </li>
        </ul>
      </nav>
      ;
    </>
  );
}
