export default function AccountingMenuSegment({
  currentPath = "",
  handleNavigation,
}) {
  return (
    <>
      <nav className="sidebar-nav" id="menu-right-mini-12" data-simplebar>
        <ul className="sidebar-menu" id="sidebarnav">
          <li className="nav-small-cap">
            <span className="hide-menu">Payment Configuration</span>
          </li>
          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                ["paymentTypes"].includes(currentPath) ? "active" : ""
              }`}
              onClick={handleNavigation("/paymentTypes")}
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Payment Types"
            >
              <iconify-icon icon="solar:list-linear"></iconify-icon>
              Payment Types
            </a>
          </li>
          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                ["paymentSubTypes"].includes(currentPath) ? "active" : ""
              }`}
              onClick={handleNavigation("/paymentSubTypes")}
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Payment Types"
            >
              <iconify-icon icon="solar:list-linear"></iconify-icon>
              Payment Sub Types
            </a>
          </li>
          <li className="nav-small-cap">
            <span className="hide-menu">Online Payments</span>
          </li>
          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                currentPath === "onlinePayments" ? "active" : ""
              }`}
              onClick={handleNavigation("/onlinePayments")}
              aria-expanded="false"
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Online Payments List"
            >
              <iconify-icon icon="solar:wad-of-money-linear"></iconify-icon>
              <span className="hide-menu">Payments</span>
            </a>
          </li>
          <li className="nav-small-cap">
            <span className="hide-menu">Expense Master</span>
          </li>

          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                ["expense"].includes(currentPath)
                  ? "active"
                  : ""
              }`}
              onClick={handleNavigation("/expense")}
              aria-expanded="false"
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Expense History List"
            >
              <iconify-icon icon="solar:hand-money-linear"></iconify-icon>
              <span className="hide-menu">Expense</span>
            </a>
          </li>
          <li className="sidebar-item">
            <a
              className={`sidebar-link ${
                ["expenseHistory"].includes(currentPath)
                  ? "active"
                  : ""
              }`}
              onClick={handleNavigation("/expenseHistory")}
              aria-expanded="false"
              data-bs-toggle="tooltip"
              data-bs-custom-class="custom-tooltip"
              data-bs-placement="right"
              data-bs-title="Expense History List"
            >
              <iconify-icon icon="solar:history-linear"></iconify-icon>
              <span className="hide-menu">Expense History</span>
            </a>
          </li>
        </ul>
      </nav>
      ;
    </>
  );
}
