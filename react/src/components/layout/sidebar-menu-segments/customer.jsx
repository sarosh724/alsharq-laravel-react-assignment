export default function CustomerMenuSegment({
  currentPath = "",
  handleNavigation,
}) {
  return (
    <>
      <nav className="sidebar-nav" id="menu-right-mini-10" data-simplebar>
        <ul className="sidebar-menu" id="sidebarnav">
          <li className="nav-small-cap">
            <span className="hide-menu">Customer Master</span>
          </li>
          <li className="sidebar-item">
            {/* <a
                className={`sidebar-link has-arrow ${
                  [
                    "customers",
                    "createCustomer",
                    "editCustomer",
                    "viewCustomer",
                  ].includes(currentPath)
                    ? "active"
                    : ""
                }`}
                aria-expanded="false"
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="Customer Master"
              >
                <iconify-icon icon="solar:user-linear"></iconify-icon>
                <span className="hide-menu">Customer Master</span>
              </a> */}
            {/* <ul
                aria-expanded="false"
                className={`collapse first-level ${
                  [
                    "customers",
                    "createCustomer",
                    "editCustomer",
                    "viewCustomer",
                  ].includes(currentPath)
                    ? "in"
                    : ""
                }`}
              > */}
            <li className="sidebar-item">
              <a
                className={`sidebar-link ${
                  ["createCustomer"].includes(currentPath) ? "active" : ""
                }`}
                onClick={handleNavigation("/createCustomer")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="Add Customer"
              >
                <iconify-icon icon="solar:user-plus-linear"></iconify-icon>
                Add Customer
              </a>
            </li>
            <li className="sidebar-item">
              <a
                className={`sidebar-link ${
                  [
                    "customers",
                    "editCustomer",
                    "viewCustomer",
                    "customerPaymentSettlement",
                  ].includes(currentPath)
                    ? "active"
                    : ""
                }`}
                onClick={handleNavigation("/customers")}
                data-bs-toggle="tooltip"
                data-bs-custom-class="custom-tooltip"
                data-bs-placement="right"
                data-bs-title="All Customers Listing"
              >
                <iconify-icon icon="solar:list-linear"></iconify-icon>
                All Customers
              </a>
            </li>
            {/* </ul> */}
          </li>
        </ul>
      </nav>
      ;
    </>
  );
}
