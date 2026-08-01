import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import useThemeSettings from "../../hooks/useThemeSettings";
import { setSidebarValue } from "../../feature/slice/appConfigSlice";
import UseBootstrapTooltips from "../custom/use_bootstrap_tooltips";

export default function ShortLinks() {
  UseBootstrapTooltips();
  const { toggleSidebarType } = useThemeSettings();
  const pathSegments = window.location.pathname.split("/").filter(Boolean); // Splits and removes empty strings
  const currentPath = pathSegments[0];
  const dispatch = useDispatch();
  // const navigate = useNavigate();
  const isMobile = useSelector((state) => state.appConfig.isMobile);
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
      // navigate(route);
    }
  };
  return (
    <>
    </>
  );
}
