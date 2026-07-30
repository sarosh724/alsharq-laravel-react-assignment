export default function DashboardMenuSegment({currentPath = "", handleNavigation}) {
  return (
    <>
      <nav className="sidebar-nav" id="menu-right-mini-1" data-simplebar>
        <ul className="sidebar-menu" id="sidebarnav">
          <li className="nav-small-cap">
            <span className="hide-menu">Dashboards</span>
          </li>
          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                currentPath === "dashboard" ? "active" : ""
              }`}
              onClick={handleNavigation("/dashboard")}
              aria-expanded="false"
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Primary Dashboard"
            >
              <iconify-icon icon="solar:chart-line-duotone"></iconify-icon>
              <span className="hide-menu">Primary</span>
            </a>
          </li>
        </ul>
      </nav>
      ;
    </>
  );
}
