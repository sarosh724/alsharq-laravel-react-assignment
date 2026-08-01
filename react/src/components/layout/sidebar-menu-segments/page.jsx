import useHasPermission from "../../../hooks/useHasPermission";

export default function PageMenuSegment({
  currentPath = "",
  handleNavigation,
}) {
  const { hasPermission } = useHasPermission();

  const canSeeMenus = hasPermission("pages.list");
  const canSeePages = hasPermission("pages.list");

  // hide the whole section if the user can manage neither
  if (!canSeeMenus && !canSeePages) {
    return null;
  }
  return (
    <>
      <nav className="sidebar-nav" id="menu-right-mini-3" data-simplebar>
        <ul className="sidebar-menu" id="sidebarnav">
          <li className="nav-small-cap">
            <span className="hide-menu">Page/Menu Management</span>
          </li>
          {canSeeMenus && (
            <li className="sidebar-item">
              <a
                className={`sidebar-link 
                      ${["menus"].includes(currentPath)
                    ? "active"
                    : ""
                  }`}
                onClick={handleNavigation("/menus")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="Menus"
              >
                <iconify-icon
                  icon="solar:menu-dots-linear"
                  class="fs-7"
                ></iconify-icon>
                <span className="icon-small"></span>
                Menus
              </a>
            </li>
          )}
          {canSeePages && (
            <li className="sidebar-item">
              <a
                className={`sidebar-link 
                      ${["pages"].includes(currentPath) ? "active" : ""
                  }`}
                onClick={handleNavigation("/pages")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="Pages"
              >
                <iconify-icon
                  icon="solar:document-linear"
                  class="fs-7"
                ></iconify-icon>
                <span className="icon-small"></span>
                Pages
              </a>
            </li>
          )}
        </ul>
      </nav>
      ;
    </>
  );
}
