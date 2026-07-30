import { useLocation } from "react-router-dom";
import { useEffect } from "react";
export default function UseBootstrapTooltips(reinitialize) {
  const location = useLocation();
  useEffect(() => {
    const tooltipTriggerList = Array.from(
      document.querySelectorAll('[data-bs-toggle="tooltip"]')
    );
    
    tooltipTriggerList.forEach((tooltipTriggerEl) => {
      // Dispose existing tooltip instance if any
      const existingTooltip = window.bootstrap.Tooltip.getInstance(tooltipTriggerEl);
      if (existingTooltip) {
        existingTooltip.dispose();
      }
      // Initialize new tooltip
      new window.bootstrap.Tooltip(tooltipTriggerEl);
    });
  }, [location.pathname, reinitialize]);
  return <></>;
}
