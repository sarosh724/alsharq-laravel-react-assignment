import { Form, Formik } from "formik";
import { Table } from "../../components/datatable";
import { PaginationComponent } from "../../components/pagination";
import FormikField from "../../components/formikField";
import { useEffect, useMemo, useState } from "react";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import { ViewUserModal } from "../user_profile/view";
import { setShowWebLoader } from "../../feature/slice/commonSlice";
import { useDispatch } from "react-redux";
import { Modal } from "react-bootstrap";
import { useShopHistoryListQuery } from "../../feature/api/shopDataApiSlice";
import { Link } from "react-router-dom";
import Fancybox from "../../components/custom/use_fancy_box";

export default function ShopHistory() {
  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(1);
  const [filterKeywords, setFilterKeywords] = useState("");
  const { data: shopHistoryResp, isLoading: isHistoryLoading } =
    useShopHistoryListQuery({
      page: currentPage,
      keywords: filterKeywords,
    });
  const shopHistoryList = useMemo(() => {
    if (!shopHistoryResp?.data?.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return shopHistoryResp?.data?.list;
  }, [currentPage, shopHistoryResp?.data?.list]);
  const pageData = useMemo(
    () => shopHistoryResp?.data?.page ?? null,
    [shopHistoryResp]
  );
  const handleKeywordsFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterKeywords(selectedValue);
    } catch (error) {
      handleApiErrors(error);
    }
  };

  /* **************** End Filter ***************** */

  /* **************** Start Paginatation ***************** */
  const fetchData = async (page) => {
    try {
      setCurrentPage(page); // Update the page state
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Paginatation ***************** */

  function resetFilters() {
    setFilterKeywords("");
  }

  // start modified by user modal functionality
  const [showModifiedByModal, setShowModifiedByModal] = useState(false);
  const [selectedModifiedById, setSelectedModifiedById] = useState(null);

  const openModifiedByModal = (userId) => {
    setSelectedModifiedById(userId);
    setShowModifiedByModal(true);
  };

  const closeModifiedByModal = () => {
    setShowModifiedByModal(false);
    setSelectedModifiedById(null);
  };

  // end modified by user modal functionality

  /* **************** start show invoice history Model ******************* */
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const handleHistoryModalClose = () => setShowHistoryModal(false);
  const handleHistoryModalShow = () => setShowHistoryModal(true);
  /* **************** end show invoice history Model ******************* */

  const [historyModalValues, setHistoryModalValues] = useState({});

  const onViewHistoryHandler = (d) => {
    setHistoryModalValues(d);
    handleHistoryModalShow();
  };

  /* **************** Web Loader  ******************* */
  useEffect(() => {
    dispatch(setShowWebLoader(isHistoryLoading));
  }, [isHistoryLoading, dispatch]);
  /* **************** End Web Loader  ******************* */

  return (
    <>
      <div className="card">
        <div className="card-body">
          <div className="tab-content" id="pills-tabContent">
            <div
              className="tab-pane fade show active"
              id="pills-account"
              role="tabpanel"
              aria-labelledby="pills-account-tab"
              tabIndex="0"
            >
              <div className="row">
                <div className="col-lg-12 d-flex align-items-stretch">
                  <div className="card w-100 border position-relative overflow-hidden mb-0">
                    <div className="px-4 py-3 border-bottom">
                      <div className="d-sm-flex align-items-center justify-space-between">
                        <h4 className="card-title">Shop History</h4>
                        <nav aria-label="breadcrumb" className="ms-auto">
                          <ol className="breadcrumb d-flex justify-content-end align-items-center">
                            <li className="breadcrumb-item" aria-current="page">
                              <button
                                className="btn bg-primary-subtle text-primary"
                                type="button"
                                data-bs-toggle="offcanvas"
                                data-bs-target="#offcanvasWithBothOptions"
                                aria-controls="offcanvasWithBothOptions"
                              >
                                <i className="ti ti-filter fs-4 me-2"></i>
                                Filters
                              </button>
                            </li>
                          </ol>
                        </nav>
                      </div>
                    </div>

                    {/* start new filter design with offcanvas */}

                    <div
                      className="offcanvas offcanvas-end "
                      data-bs-scroll="true"
                      tabIndex="-1"
                      id="offcanvasWithBothOptions"
                      aria-labelledby="offcanvasWithBothOptionsLabel"
                    >
                      <div className="offcanvas-header">
                        <h5
                          className="offcanvas-title"
                          id="offcanvasWithBothOptionsLabel"
                        >
                          Filters
                        </h5>
                        <button
                          type="button"
                          className="btn-close text-reset"
                          data-bs-dismiss="offcanvas"
                          aria-label="Close"
                        ></button>
                      </div>
                      <Formik
                        initialValues={{
                          search_by_keyword: filterKeywords || "",
                        }}
                      >
                        {(FormikProps) => {
                          return (
                            <Form>
                              <div
                                className="offcanvas-body overflow-auto"
                                style={{
                                  maxHeight: "calc(100vh - 150px)",
                                  minHeight: "calc(100vh - 150px)",
                                }}
                              >
                                <div className="row ">
                                  <div className=" col-12">
                                    <label
                                      htmlFor="text-srh"
                                      className="form-label"
                                    >
                                      Keywords
                                    </label>
                                    <div className="position-relative">
                                      <FormikField
                                        type="text"
                                        className="form-control search-chat py-2 ps-5"
                                        id="text-srh"
                                        name="search_by_keyword"
                                        onChange={handleKeywordsFilter}
                                        placeholder="Search By Keywords ..."
                                        value={filterKeywords}
                                      />
                                      <i className="ti ti-search position-absolute top-50 start-0 translate-middle-y fs-6 text-dark ms-3"></i>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="offcanvas-footer border-top p-3">
                                <div className="d-flex justify-content-end  row">
                                  <div className="col-6 ">
                                    <button
                                      data-bs-dismiss="offcanvas"
                                      aria-label="Close"
                                      type="button"
                                      className="btn btn-outline-secondary me-2 w-100"
                                      onClick={() => {
                                        resetFilters();
                                        FormikProps.handleReset();
                                      }}
                                    >
                                      Reset
                                    </button>
                                  </div>
                                  <div className="col-6">
                                    <button
                                      className="btn btn-primary w-100"
                                      type="button"
                                      data-bs-dismiss="offcanvas"
                                      aria-label="Close"
                                    >
                                      Apply
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </Form>
                          );
                        }}
                      </Formik>
                    </div>

                    {/* end new filter design with offcanvas */}
                    <Table
                      headCells={[
                        { key: "sel_id", label: "#", align: "left" },
                        {
                          key: "shop_name",
                          label: "Name",
                          align: "left",
                        },
                        {
                          key: "shop_email",
                          label: "Email",
                          align: "left",
                        },
                        {
                          key: "shop_phone",
                          label: "Phone",
                          align: "left",
                        },
                        {
                          key: "country_iso3",
                          label: "Country",
                          align: "left",
                        },
                        {
                          key: "country_currency_code",
                          label: "Currency",
                          align: "left",
                        },
                        {
                          key: "created_at",
                          label: "Created At",
                          align: "left",
                        },
                        {
                          key: "modified_by_name",
                          label: "Modified By",
                          align: "left",
                          openModal: (row) => ({
                            modal: () => openModifiedByModal(row.modified_by),
                          }),
                        },
                      ]}
                      data={shopHistoryList}
                      customActions={[
                        {
                          label: "View",
                          icon: "ti ti-eye",
                          handler: onViewHistoryHandler,
                          display: () => true,
                        },
                      ]}
                    />
                    <div className="ms-2">
                      <PaginationComponent
                        totalCount={pageData?.total_count}
                        pageSize={pageData?.page_size}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        onPageChange={fetchData}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview History */}
      <Modal
        show={showHistoryModal}
        onHide={handleHistoryModalClose}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Shop History</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="row">
            <div className="col-lg-12 col-md-12 col-sm-12">
              <div className="p-2">
                <div className="body pt-6">
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Logo</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        <Link
                          target="new"
                          className=""
                          to={`${historyModalValues?.shop_logo}`}
                          data-bs-toggle="tooltip"
                          data-bs-placement="top"
                          data-bs-title="Click to view full Logo"
                        >
                          <Fancybox options={{ infinite: false }}>
                            <img
                              src={historyModalValues?.shop_logo}
                              alt={"Shop logo"}
                              className="img-fluid rounded-circle"
                              width="120"
                              height="120"
                              data-fancybox="gallery"
                            />
                          </Fancybox>
                        </Link>
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Shop Name</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.shop_name}
                      </h6>
                      <h6 className="fw-bolder mb-1 lh-base mt-2">
                        {historyModalValues?.shop_name_ar}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Phone</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.country_phone_code +
                          historyModalValues?.shop_phone}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">
                        Alternative Phone
                      </span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.country_alternate_phone_code +
                          historyModalValues?.alternate_shop_phone}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Email</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.shop_email}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Country</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.country_iso3}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Latitude</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.latitude}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Longitude</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.longitude}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Currency</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.country_currency_code}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Location</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.shop_location}
                      </h6>
                      <h6 className="fw-bolder mb-1 lh-base mt-2">
                        {historyModalValues?.shop_location_ar}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Address</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.shop_address}
                      </h6>
                      <h6 className="fw-bolder mb-1 lh-base mt-2">
                        {historyModalValues?.shop_address_ar}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Created At</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.created_at}
                      </h6>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      {/* start modified by user modal */}
      {showModifiedByModal && (
        <ViewUserModal
          user={selectedModifiedById}
          onClose={closeModifiedByModal}
        />
      )}
      {/* end modified by user modal */}
    </>
  );
}
