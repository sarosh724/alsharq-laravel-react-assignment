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
      <li className="nav-item d-none d-lg-flex dropdown nav-icon-hover-bg rounded-circle">
        <div className="hover-dd">
          <a
            className="nav-link"
            id="drop2"
            href="javascript:void(0)"
            aria-haspopup="true"
            aria-expanded="false"
            data-bs-toggle="tooltip"
            data-bs-custom-class="custom-tooltip"
            data-bs-placement="right"
            data-bs-title="Quick Links"
          >
            <iconify-icon
              icon="solar:widget-3-line-duotone"
              class="fs-6"
            ></iconify-icon>
          </a>
          <div
            className="dropdown-menu dropdown-menu-nav dropdown-menu-animate-up py-0 overflow-hidden shortlinks"
            aria-labelledby="drop2"
          >
            <div className="position-relative">
              <div className="row">
                <div className="col-md-12">
                  <div className="p-4 pb-3">
                    <div className="row">
                      <div className="col-md-6">
                        <div className="position-relative">
                          <Link
                            onClick={handleNavigation("/createSale")}
                            to={"/createSale"}
                            className="d-flex align-items-center pb-9 position-relative create-sale-order-link"
                          >
                            <div className="bg-success-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                              <iconify-icon
                                icon="solar:cart-plus-linear"
                                class="fs-7 text-success"
                              ></iconify-icon>
                            </div>
                            <div>
                              <h6 className="mb-0">Order</h6>
                              <span className="d-block text-body-color">
                                Create New Order
                              </span>
                            </div>
                          </Link>
                          <Link
                            onClick={handleNavigation("/createQuotation")}
                            to={"/createQuotation"}
                            className="d-flex align-items-center pb-9 position-relative"
                          >
                            <div className="bg-secondary-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                              <iconify-icon
                                icon="solar:cart-plus-linear"
                                class="fs-7 text-secondary"
                              ></iconify-icon>
                            </div>
                            <div>
                              <h6 className="mb-0">Quotation</h6>
                              <span className=" d-block text-body-color">
                                Create New Quotation
                              </span>
                            </div>
                          </Link>
                          <Link
                            onClick={handleNavigation("/createReturnOrder")}
                            to={"/createReturnOrder"}
                            className="d-flex align-items-center pb-9 position-relative"
                          >
                            <div className="bg-danger-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                              <iconify-icon
                                icon="solar:cart-plus-linear"
                                class="fs-7 text-danger"
                              ></iconify-icon>
                            </div>
                            <div>
                              <h6 className="mb-0">Return </h6>
                              <span className=" d-block text-body-color">
                                Return Order
                              </span>
                            </div>
                          </Link>
                          <Link
                            onClick={handleNavigation("/createCustomer")}
                            to={"/createCustomer"}
                            className="d-flex align-items-center pb-9 position-relative"
                          >
                            <div className="bg-success-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                              <iconify-icon
                                icon="solar:user-heart-outline"
                                class="fs-7 text-success"
                              ></iconify-icon>
                            </div>
                            <div>
                              <h6 className="mb-0">Customers </h6>
                              <span className=" d-block text-body-color">
                                Create new Customers
                              </span>
                            </div>
                          </Link>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="position-relative">
                          <Link
                            onClick={handleNavigation("/productDetails")}
                            to={"/productDetails"}
                            className="d-flex align-items-center pb-9 position-relative"
                          >
                            <div className="bg-success-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                              <iconify-icon
                                icon="solar:box-linear"
                                class="fs-7 text-success"
                              ></iconify-icon>
                            </div>
                            <div>
                              <h6 className="mb-0">Items </h6>
                              <span className=" d-block text-body-color">
                                Items Listing
                              </span>
                            </div>
                          </Link>
                          <Link
                            onClick={handleNavigation("/inventory")}
                            to={"/inventory"}
                            className="d-flex align-items-center pb-9 position-relative"
                          >
                            <div className="bg-primary-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                              <iconify-icon
                                icon="solar:archive-linear"
                                class="fs-7 text-primary"
                              ></iconify-icon>
                            </div>
                            <div>
                              <h6 className="mb-0">Inventory </h6>
                              <span className=" d-block text-body-color">
                                Inventory Listing
                              </span>
                            </div>
                          </Link>
                          <Link
                            onClick={handleNavigation(
                              "/outOfStockQuantityInventory"
                            )}
                            to={"/outOfStockQuantityInventory"}
                            className="d-flex align-items-center pb-9 position-relative"
                          >
                            <div className="bg-secondary-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                              <iconify-icon
                                icon="solar:archive-linear"
                                class="fs-7 text-secondary"
                              ></iconify-icon>
                            </div>
                            <div>
                              <h6 className="mb-0">Out Of Stock</h6>
                              <span className=" d-block text-body-color">
                                Out Of Stock By Quantity
                              </span>
                            </div>
                          </Link>
                          <Link
                            onClick={handleNavigation(
                              "/minimumStockAlertQuantityInventory"
                            )}
                            to={"/minimumStockAlertQuantityInventory"}
                            className="d-flex align-items-center pb-9 position-relative"
                          >
                            <div className="bg-warning-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                              <iconify-icon
                                icon="solar:archive-linear"
                                class="fs-7 text-warning"
                              ></iconify-icon>
                            </div>
                            <div>
                              <h6 className="mb-0">Minimum Stock Alert </h6>
                              <span className=" d-block text-body-color">
                                Minimum Stock Alert
                              </span>
                            </div>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* <div className="col-4 d-none d-lg-flex">
                  <img
                    src="../assets/images/backgrounds/mega-dd-bg.jpg"
                    alt="mega-dd"
                    className="img-fluid mega-dd-bg"
                  />
                </div> */}
              </div>
            </div>
          </div>
        </div>
      </li>
    </>
  );
}
