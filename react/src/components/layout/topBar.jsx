import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Dropdown } from "react-bootstrap"; // Import react-bootstrap Dropdown
import UseThemeSettings from "../../hooks/useThemeSettings";
import { setSidebarValue } from "../../feature/slice/appConfigSlice";
import { persistor } from "../../feature/store";
import ShortLinks from "./shortlinks";
// import { useGetAllSaleListQuery } from "../../feature/api/saleDataApiSlice";
// import {
//   useGetNotificationsQuery,
//   useUpdateShopNotificationAsReadMutation,
// } from "../../feature/api/notificationsDataApiSlice";
import WebLoader from "../webLoader";
import { handleApiErrors } from "../../hooks/handleApiErrors";
// import { redirectionBasedOnNtype } from "../../utils/notificationRedirections";
import { useEffect } from "react";
import { setShowWebLoader } from "../../feature/slice/commonSlice";

export default function TopBar() {
  // const pathSegments = window.location.pathname.split("/").filter(Boolean); // Splits and removes empty strings
  // const currentPath = pathSegments[0];
  const user = useSelector((state) => state.authState.user);
  const isBranchFilterActive = useSelector(
      (state) => state.authState.is_branch_filter_active
    );
  const userProfileImage = useSelector(
    (state) => state.authState.user_profile_image
  );
  const dispatch = useDispatch();
  const isMobile = useSelector((state) => state.appConfig.isMobile);
  const sidebarValue = useSelector((state) => state.appConfig.sidebarValue);
  const navigate = useNavigate();
  const {
    toggleThemeDarkLight,
    toggleThemeDirection,
    toggleThemeLayout,
    toggleSidebarType,
  } = UseThemeSettings();

  const handleLogout = async () => {
    persistor.purge();
    dispatch({ type: "RESET_STATE" });
  };

  // get pending payment orders
  // const {
  //   data: pendingPaymentOrders,
  //   isLoading: isPendingPaymentOrderLoading,
  // } = useGetAllSaleListQuery(
  //   {
  //     next_payment_date_status: parseInt(1),
  //     branch_id: isBranchFilterActive ? user?.branch_id : null,
  //     page: 1
  //   },
  //   {
  //     // skip: false,
  //     pollingInterval: 30000, // Poll every 30 seconds
  //     // refetchOnFocus: true
  //   }
  // );




  // const [
  //   handleUpdateNotificationAsReadDataApi,
  //   { isLoading: isUpdateNotificationAsReadLoading },
  // ] = useUpdateShopNotificationAsReadMutation();

  // const handleCreateUpdateTransactionFeeFormSubmitFunction = async (
  //   notification
  // ) => {
  //   try {
  //     // dispatch(setShowWebLoader(true));
  //     const updatedBody = {
  //       notification_id: parseInt(notification?.id),
  //     };
  //     await handleUpdateNotificationAsReadDataApi(updatedBody).unwrap();

  //     // Navigate after a short delay to ensure state updates complete
  //     setTimeout(() => {
  //       // navigate(
  //       //   `${
  //       //     redirections.find((x) => x.type === notification.n_type)
  //       //       ?.redirection
  //       //   }/${notification.n_id}`
  //       // );

  //       const redirectionConfig = redirections.find(
  //         (x) => x.type === notification?.n_type
  //       );
  //       const route = notification?.n_id
  //         ? `${redirectionConfig?.redirectionWithNid}/${notification?.n_id}`
  //         : redirectionConfig?.redirectionWithoutNid;

  //       navigate(route);
  //     }, 100); // Reduced delay since react-bootstrap handles dropdown closure
  //   } catch (error) {
  //     handleApiErrors(error);
  //   } 
  //   // finally {
  //   //   dispatch(setShowWebLoader(false));
  //   // }
  // };

  /* **************** Web Loader  ******************* */
  // useEffect(() => {
  //   dispatch(
  //     setShowWebLoader(
  //       isPendingPaymentOrderLoading ||
  //         isNotificationLoading 
  //         // ||
  //         // isUpdateNotificationAsReadLoading
  //     )
  //   );
  // }, [
  //   isPendingPaymentOrderLoading,
  //   isNotificationLoading,
  //   isUpdateNotificationAsReadLoading,
  //   dispatch,
  // ]);

  // if (
  //   isPendingPaymentOrderLoading ||
  //   isNotificationLoading ||
  //   isUpdateNotificationAsReadLoading
  // ) {
  //   return  <WebLoader></WebLoader>;
  // }

  /* **************** End Web Loader  ******************* */

  return (
    <>
      {/* <!--  Header Start --> */}
      <header className="topbar">
        <div className="with-vertical">
          {/* <!-- ---------------------------------- -->
          <!-- Start Vertical Layout Header -->
          <!-- ---------------------------------- --> */}
          <nav className="navbar navbar-expand-lg p-0">
            <ul className="navbar-nav">
              <li className="nav-item d-flex d-xl-none">
                <a
                  className="nav-link nav-icon-hover-bg rounded-circle sidebartoggler1"
                  id="headerCollapse1"
                  onClick={() => toggleSidebarType()}
                >
                  <iconify-icon
                    icon="solar:hamburger-menu-line-duotone"
                    class="fs-6"
                  ></iconify-icon>
                </a>
              </li>
              {/* <ShortLinks /> */}
            </ul>

            <div className="d-block d-lg-none py-9 py-xl-0">
              <img
                src="/assets/images/logos/logo.png"
                alt="matdash-img"
                style={{ width: "50%" }}
              />
            </div>
            <Link
              onClick={() =>
                isMobile && sidebarValue === "full"
                  ? dispatch(setSidebarValue("mini-sidebar"))
                  : dispatch(setSidebarValue("mini-sidebar"))
              }
              className="navbar-toggler p-0 border-0 nav-icon-hover-bg rounded-circle"
              href="#"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNav"
              aria-controls="navbarNav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <iconify-icon
                icon="solar:menu-dots-bold-duotone"
                class="fs-6"
              ></iconify-icon>
            </Link>
            <div
              className="collapse navbar-collapse justify-content-end"
              id="navbarNav"
            >
              <div className="d-flex align-items-center justify-content-between">
                <ul className="navbar-nav flex-row mx-auto ms-lg-auto align-items-center justify-content-center">
                  {/* <!-- ------------------------------- -->
                  <!-- dark-layout light-layout Dropdown -->
                  <!-- ------------------------------- --> */}
                  <li className="nav-item">
                    <a
                      className="nav-link moon dark-layout nav-icon-hover-bg rounded-circle"
                      onClick={toggleThemeDarkLight}
                    >
                      <iconify-icon
                        icon="solar:moon-line-duotone"
                        class="moon fs-6"
                      ></iconify-icon>
                    </a>
                    <a
                      className="nav-link sun light-layout nav-icon-hover-bg rounded-circle"
                      style={{ display: "none" }}
                    >
                      <iconify-icon
                        icon="solar:sun-2-line-duotone"
                        class="sun fs-6"
                      ></iconify-icon>
                    </a>
                  </li>
                  {/* <!-- ------------------------------- -->
                  <!-- start profile Dropdown -->
                  <!-- ------------------------------- --> */}
                  <li className="nav-item dropdown">
                    <a
                      className="nav-link"
                      href="javascript:void(0);"
                      id="drop1"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      <div className="d-flex align-items-center gap-2 lh-base">
                        <img
                          src={userProfileImage}
                          className="topBarLogo"
                          width="35"
                          height="35"
                          alt="matdash-img"
                        />
                        <iconify-icon
                          icon="solar:alt-arrow-down-bold"
                          class="fs-2"
                        ></iconify-icon>
                      </div>
                    </a>
                    <div
                      className="dropdown-menu profile-dropdown dropdown-menu-end dropdown-menu-animate-up"
                      aria-labelledby="drop1"
                    >
                      <div className="position-relative px-4 pt-3 pb-2">
                        <div className="d-flex align-items-center mb-3 pb-3 border-bottom gap-6">
                          <img
                            src={userProfileImage}
                            className="topBarLogo"
                            width="56"
                            height="56"
                            alt="matdash-img"
                          />
                          <div>
                            <h5 className="mb-0 fs-12">
                              {user?.name}{" "}
                              <span className="text-success fs-11"></span>
                            </h5>
                            <p className="mb-0 text-dark">{user?.email}</p>
                          </div>
                        </div>
                        <div className="message-body">
                          <a
                            style={{ cursor: "pointer" }}
                            onClick={() => navigate("/account")}
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            My Profile
                          </a>
                          <Link
                            onClick={handleLogout}
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            Sign Out
                          </Link>
                        </div>
                      </div>
                    </div>
                  </li>
                  {/* <!-- ------------------------------- -->
                  <!-- end profile Dropdown -->
                  <!-- ------------------------------- --> */}
                </ul>
              </div>
            </div>
          </nav>
          {/* <!-- ---------------------------------- -->
          <!-- End Vertical Layout Header -->
          <!-- ---------------------------------- --> */}
        </div>
        <div className="app-header with-horizontal">
          <nav className="navbar navbar-expand-xl container-fluid p-0">
            <ul className="navbar-nav align-items-center">
              <li className="nav-item d-flex d-xl-none">
                <Link
                  className="nav-link sidebartoggler nav-icon-hover-bg rounded-circle"
                  id="sidebarCollapse"
                  href="#"
                >
                  <iconify-icon
                    icon="solar:hamburger-menu-line-duotone"
                    class="fs-7"
                  ></iconify-icon>
                </Link>
              </li>
              <li className="nav-item d-none d-xl-flex align-items-center">
                <Link to="/" className="text-nowrap nav-link">
                  <img src="/assets/images/logos/logo.png" alt="matdash-img" />
                </Link>
              </li>
            </ul>
            <div className="d-block d-xl-none">
              <Link to="/" className="text-nowrap nav-link">
                <img src="/assets/images/logos/logo.png" alt="matdash-img" />
              </Link>
            </div>
            <Link
              className="navbar-toggler nav-icon-hover p-0 border-0 nav-icon-hover-bg rounded-circle"
              href="#"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNav"
              aria-controls="navbarNav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="p-2">
                <i className="ti ti-dots fs-7"></i>
              </span>
            </Link>
            <div
              className="collapse navbar-collapse justify-content-end"
              id="navbarNav"
            >
              <div className="d-flex align-items-center justify-content-between px-0 px-xl-8">
                <ul className="navbar-nav flex-row mx-auto ms-lg-auto align-items-center justify-content-center">
                  <li className="nav-item">
                    <Link
                      className="nav-link nav-icon-hover-bg rounded-circle moon dark-layout"
                      onClick={toggleThemeDarkLight}
                    >
                      <iconify-icon
                        icon="solar:moon-line-duotone"
                        class="moon fs-6"
                      ></iconify-icon>
                    </Link>
                    <Link
                      className="nav-link nav-icon-hover-bg rounded-circle sun light-layout"
                      onClick={toggleThemeDarkLight}
                      style={{ display: "none" }}
                    >
                      <iconify-icon
                        icon="solar:sun-2-line-duotone"
                        class="sun fs-6"
                      ></iconify-icon>
                    </Link>
                  </li>
                  {/* <!-- ------------------------------- -->
                  <!-- start Pending Payment Alert Notification Dropdown -->
                  <!-- ------------------------------- --> */}
                 
                  {/* <!-- ------------------------------- -->
                  <!-- end Pending Payment Dropdown -->
                  <!-- ------------------------------- --> */}
                  {/* <!-- ------------------------------- -->
                  <!-- start language Dropdown -->
                  <!-- ------------------------------- --> */}
                  <li className="nav-item dropdown nav-icon-hover-bg rounded-circle">
                    <Link
                      className="nav-link"
                      href="#"
                      id="drop2"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      <img
                        src="/assets/images/flag/icon-flag-en.svg"
                        alt="matdash-img"
                        width="20px"
                        height="20px"
                        className="rounded-circle object-fit-cover round-20"
                      />
                    </Link>
                    <div
                      className="dropdown-menu dropdown-menu-end dropdown-menu-animate-up"
                      aria-labelledby="drop2"
                    >
                      <div className="message-body">
                        <Link
                          onClick={toggleThemeLayout}
                          className="d-flex align-items-center gap-2 py-3 px-4 dropdown-item"
                        >
                          <div className="position-relative">
                            <img
                              src="/assets/images/flag/icon-flag-en.svg"
                              alt="matdash-img"
                              width="20px"
                              height="20px"
                              className="rounded-circle object-fit-cover round-20"
                            />
                          </div>
                          <p className="mb-0 fs-3">English (UK)</p>
                        </Link>
                        <Link
                          onClick={toggleThemeDirection}
                          className="d-flex align-items-center gap-2 py-3 px-4 dropdown-item"
                        >
                          <div className="position-relative">
                            <img
                              src="/assets/images/flag/icon-flag-sa.svg"
                              alt="matdash-img"
                              width="20px"
                              height="20px"
                              className="rounded-circle object-fit-cover round-20"
                            />
                          </div>
                          <p className="mb-0 fs-3">عربي (Arabic)</p>
                        </Link>
                      </div>
                    </div>
                  </li>
                  {/* <!-- ------------------------------- -->
                  <!-- end language Dropdown -->
                  <!-- ------------------------------- --> */}
                  {/* <!-- ------------------------------- -->
                  <!-- start profile Dropdown -->
                  <!-- ------------------------------- --> */}
                  <li className="nav-item dropdown">
                    <Link
                      className="nav-link"
                      href="#"
                      id="drop1"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      <div className="d-flex align-items-center gap-2 lh-base">
                        <img
                          src={userProfileImage}
                          className="rounded-circle1"
                          width="35"
                          height="35"
                          alt="matdash-img"
                        />
                        <iconify-icon
                          icon="solar:alt-arrow-down-bold"
                          class="fs-2"
                        ></iconify-icon>
                      </div>
                    </Link>
                    <div
                      className="dropdown-menu profile-dropdown dropdown-menu-end dropdown-menu-animate-up"
                      aria-labelledby="drop1"
                    >
                      <div className="position-relative px-4 pt-3 pb-2">
                        <div className="d-flex align-items-center mb-3 pb-3 border-bottom gap-6">
                          <img
                            src={userProfileImage}
                            className="rounded-circle"
                            width="56"
                            height="56"
                            alt="matdash-img"
                          />
                          <div>
                            <h5 className="mb-0 fs-12">
                              {user?.name}{" "}
                              <span className="text-success fs-11">Pro</span>
                            </h5>
                            <p className="mb-0 text-dark">{user?.email}</p>
                          </div>
                        </div>
                        <div className="message-body">
                          <Link
                            to="/"
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            My Profile
                          </Link>
                          <Link
                            to="/"
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            My Subscription
                          </Link>
                          <Link
                            to="/"
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            My Invoice{" "}
                            <span className="badge bg-danger-subtle text-danger rounded ms-8">
                              4
                            </span>
                          </Link>
                          <Link
                            to="/"
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            Account Settings
                          </Link>
                          <Link
                            onClick={handleLogout}
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            Sign Out
                          </Link>
                        </div>
                      </div>
                    </div>
                  </li>
                  {/* <!-- ------------------------------- -->
                  <!-- end profile Dropdown -->
                  <!-- ------------------------------- --> */}
                </ul>
              </div>
            </div>
          </nav>
        </div>
      </header>
      {/* <!--  Header End --> */}

      {/* off canvas for pending payments */}
     
      {/* off canvas for pending payments */}
    </>
  );
}
