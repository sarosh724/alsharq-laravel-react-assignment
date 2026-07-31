import { useNavigate } from "react-router-dom";
import { setSidebarValue } from "../../feature/slice/appConfigSlice";
import { useDispatch, useSelector } from "react-redux";
import useThemeSettings from "../../hooks/useThemeSettings";
import UseBootstrapTooltips from "../custom/use_bootstrap_tooltips";
import DashboardMenuSegment from "./sidebar-menu-segments/dashboard";
import UserMenuSegment from "./sidebar-menu-segments/user";
import PageMenuSegment from "./sidebar-menu-segments/page";

export default function SideBarMenu() {
  UseBootstrapTooltips();
  const { toggleSidebarType } = useThemeSettings();
  const dispatch = useDispatch();
  const pathSegments = window.location.pathname.split("/").filter(Boolean); // Splits and removes empty strings
  const currentPath = pathSegments[0];
  const navigate = useNavigate();
  const isMobile = useSelector((state) => state.appConfig.isMobile);
  const user = useSelector((state) => state.authState.user);

  const sidebarValue = useSelector((state) => state.appConfig.sidebarValue);
  const handleNavigation = (route) => () => {
    if (route == "/" + currentPath) {
      if (isMobile != false) {
        toggleSidebarType();
      }
    } else {
      if (isMobile != false) {
        dispatch(setSidebarValue(null));
        if (sidebarValue == "full") {
          dispatch(setSidebarValue("mini-sidebar"));
        } else {
          dispatch(setSidebarValue("mini-sidebar"));
        }
      }
      navigate(route);
    }
  };
  document.getElementById("main-wrapper").classList.add("show-sidebar");

  return (
    <>
      <div className="sidebarmenu">
        <div className="brand-logo d-flex align-items-center nav-logo">
          <a
            onClick={handleNavigation("/dashboard")}
            className="text-nowrap logo-img "
          >
            <img
              src="/assets/images/logos/logo.svg"
              alt="Logo"
              style={{ width: "80%" }}
            />
          </a>
        </div>
        {/* ********************************************************************************** */}
        {/* DASHBOARD SEGMENT STARTS */}
        <DashboardMenuSegment
          currentPath={currentPath}
          handleNavigation={handleNavigation}
        />
        {/* DASHBOARD SEGMENT ENDS */}
        {/* ********************************************************************************** */}
        <UserMenuSegment
          currentPath={currentPath}
          handleNavigation={handleNavigation}
        />
        <PageMenuSegment
          currentPath={currentPath}
          handleNavigation={handleNavigation}
        />
      </div>
    </>
  );
}
