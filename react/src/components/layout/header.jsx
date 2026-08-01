import { useEffect, useMemo } from "react";
import SideBarMenu from "./sidebarmenu";
import UseThemeSettings from "../../hooks/useThemeSettings";
import { useDispatch, useSelector } from "react-redux";
import { setMenuModule, setIsMobile } from "../../feature/slice/appConfigSlice";
import UseBootstrapTooltips from "../custom/use_bootstrap_tooltips";
import { setSidebarValue } from "../../feature/slice/appConfigSlice";
import { setShowWebLoader } from "../../feature/slice/commonSlice";
import useHasPermission from "../../hooks/useHasPermission";
export default function Header() {
  const { toggleSidebarType } = UseThemeSettings();
  UseBootstrapTooltips();

  const dispatch = useDispatch(); // Initialize the dispatch hook
  const menuModule = useSelector((state) => state.appConfig.menuModule);

  const pathSegments = window.location.pathname.split("/").filter(Boolean); // Splits and removes empty strings
  const currentPath = pathSegments[0];
  let targetMenuModule = "mini-1";

  // Initial setup (runs once on mount)
  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    dispatch(setIsMobile(isMobile));
    dispatch(setShowWebLoader(false));

    if (!menuModule) {
      dispatch(setMenuModule("mini-1"));
    }
  }, [dispatch, menuModule]);
    
  // auto selecting mini nav based on the route path
  useEffect(() => {
    if (["dashboard"].includes(currentPath)) {
      targetMenuModule = "mini-1";
    } else if (
      [
      ].includes(currentPath)
    ) {
      targetMenuModule = "mini-1";
    } else if (
      [
        "permissions",
        "roles",
        "users",
      ].includes(currentPath)
    ) {
      targetMenuModule = "mini-2";
    }
    else if (
      [
        "menus",
        "pages",
      ].includes(currentPath)
    ) {
      targetMenuModule = "mini-3";
    }

    handleMiniNavClick(targetMenuModule);
  }, [currentPath, dispatch]);


  useEffect(() => {
    document.querySelectorAll(".mini-nav-item").forEach((item) => {
      item.classList.remove("selected");
    });
    const selectedItem = document.getElementById(menuModule);
    if (selectedItem) {
      selectedItem.classList.add("selected");
    }

    document.querySelectorAll(".sidebar-nav").forEach((item) => {
      item.classList.remove("d-block");
    });
    const menuRight = document.getElementById("menu-right-" + menuModule);
    if (menuRight) {
      menuRight.classList.add("d-block");
    }
  }, [menuModule]);

  const handleMiniNavClick = (id) => {
    dispatch(setMenuModule(id));
    dispatch(setSidebarValue("full"));
  };

    const { hasPermission } = useHasPermission();
  
    const canSeeMenus = hasPermission("pages.list");
    const canSeePages = hasPermission("pages.list");
    const canSeePermissions = hasPermission("permissions.list");
    const canSeeRoles = hasPermission("roles.list");
    const canSeeUsers = hasPermission("users.list");
  
    if (!canSeePermissions && !canSeeRoles && !canSeeUsers && !canSeeMenus && !canSeePages) {
      return null;
    }

  return (
    <>
      <aside className="side-mini-panel with-vertical">
        <div>
          <div className="iconbar">
            <div>
              <div className="mini-nav">
                <div className="brand-logo d-flex align-items-center justify-content-center">
                  <a
                    className="nav-link sidebartoggler"
                    id="headerCollapse"
                    onClick={toggleSidebarType}
                  >
                    <iconify-icon
                      icon="solar:hamburger-menu-line-duotone"
                      class="fs-7"
                    ></iconify-icon>
                  </a>
                </div>
                <ul className="mini-nav-ul" data-simplebar>
                  <li
                    className="mini-nav-item"
                    id="mini-1"
                    onClick={() => handleMiniNavClick("mini-1")}
                  >
                    <a
                      data-bs-toggle="tooltip"
                      data-bs-custom-class="custom-tooltip"
                      data-bs-placement="right"
                      data-bs-title="Dashboards"
                      className="mini-nav-item"
                    >
                      <iconify-icon
                        icon="solar:widget-linear"
                        class="fs-7"
                      ></iconify-icon>
                    </a>
                  </li>
                  {(canSeePermissions || canSeeRoles || canSeeUsers) && (
                  <li
                    className="mini-nav-item"
                    id="mini-2"
                    onClick={() => handleMiniNavClick("mini-2")}
                  >
                    <a
                      data-bs-toggle="tooltip"
                      data-bs-custom-class="custom-tooltip"
                      data-bs-placement="right"
                      data-bs-title="User Master"
                      className="mini-nav-item"
                    >
                      <iconify-icon
                        icon="solar:user-linear"
                        class="fs-7"
                      ></iconify-icon>
                    </a>
                  </li>
                  )}
                  {(canSeePages || canSeeMenus) && (
                  <li
                    className="mini-nav-item"
                    id="mini-3"
                    onClick={() => handleMiniNavClick("mini-3")}
                  >
                    <a
                      data-bs-toggle="tooltip"
                      data-bs-custom-class="custom-tooltip"
                      data-bs-placement="right"
                      data-bs-title="Pages/Menu Master"
                      className="mini-nav-item"
                    >
                      <iconify-icon
                        icon="solar:document-linear"
                        class="fs-7"
                      ></iconify-icon>
                    </a>
                  </li>
                  )}
                </ul>
              </div>
              <SideBarMenu />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
