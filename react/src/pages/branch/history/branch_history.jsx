import { Form, Formik } from "formik";
import { Table } from "../../../components/datatable";
import { PaginationComponent } from "../../../components/pagination";
import FormikField from "../../../components/formikField";
import { useEffect, useMemo, useState } from "react";
import { handleApiErrors } from "../../../hooks/handleApiErrors";
import { ViewUserModal } from "../../user_profile/view";
import { setShowWebLoader } from "../../../feature/slice/commonSlice";
import { useDispatch, useSelector } from "react-redux";
import { Modal } from "react-bootstrap";
// import { useBranchHistoryListQuery } from "../../../feature/api/branchDataApiSlice";

export default function BranchHistory({ branch_id }) {
  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(1);
  const [filterBranchType, setFilterBranchType] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);
  const [filterKeywords, setFilterKeywords] = useState("");
  const { data: branchHistoryResp, isLoading: isHistoryLoading } =
    useBranchHistoryListQuery({
      page: currentPage,
      branch_id: parseInt(branch_id),
      branch_type: parseInt(filterBranchType),
      is_publish: parseInt(filterStatus),
      keywords: filterKeywords,
    });
  const branchHistoryList = useMemo(() => {
    if (!branchHistoryResp?.data?.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return branchHistoryResp?.data?.list;
  }, [currentPage, branchHistoryResp?.data?.list]);
  const pageData = useMemo(
    () => branchHistoryResp?.data?.page ?? null,
    [branchHistoryResp]
  );

  /* **************** Start list Branch Types ******************* */
  const branchTypesData = useSelector((state) => state.commonState.branchTypes);
  const branchTypesDataList = branchTypesData?.data || [];
  const branchTypesList = branchTypesDataList.map((values) => ({
    value: values.id,
    label: values.branch_type,
  }));
  /* **************** Start list Branch Types ******************* */

  const handleKeywordsFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterKeywords(selectedValue);
    } catch (error) {
      handleApiErrors(error);
    }
  };
  const handleBranchTypeFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterBranchType(selectedValue);
    } catch (error) {
      handleApiErrors(error);
    }
  };
  const handleStatusFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterStatus(selectedValue);
    } catch (error) {
      handleApiErrors(error);
    }
  };

  const branchStatusData = useSelector(
    (state) => state.commonState.branchStatus
  );
  const branchStatusDataList = branchStatusData?.data || [];
  const branchStatusList = branchStatusDataList.map((values) => ({
    value: values.id,
    label: values.status,
  }));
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
    // setFilterDiscountType(null);
    setFilterStatus(null);
    setFilterKeywords("");
    // setFilterModifiedBy(null);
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
          <div className="row">
            <div className="col-lg-12 d-flex align-items-stretch">
              <div className="card w-100 border position-relative overflow-hidden mb-0">
                <div className="px-4 py-3 border-bottom">
                  <div className="d-sm-flex align-items-center justify-space-between">
                    <h4 className="card-title">Branch History</h4>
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
                      branch_type: filterBranchType || "",
                      status: filterStatus || "",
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
                              <div className="mt-2 col-12">
                                <label
                                  htmlFor="branch_type"
                                  className="form-label"
                                >
                                  Branch Type
                                </label>
                                <FormikField
                                  name="branch_type"
                                  className=""
                                  type="select"
                                  placeholder="All Branch Types"
                                  onChange={handleBranchTypeFilter}
                                  options={branchTypesList}
                                />
                              </div>
                              <div className="mt-2 col-12">
                                <label htmlFor="" className="form-label">
                                  Status
                                </label>
                                <FormikField
                                  name="status"
                                  type="select"
                                  placeholder="All Statuses"
                                  onChange={handleStatusFilter}
                                  options={branchStatusList}
                                />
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
                      key: "branch_type_name",
                      label: "Type",
                      align: "left",
                    },
                    {
                      key: "branch_name",
                      label: "Name",
                      align: "left",
                    },
                    {
                      key: "branch_email",
                      label: "Email",
                      align: "left",
                    },
                    {
                      key: "branch_ful_phone",
                      label: "Phone",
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
                    {
                      key: "status_name",
                      key_id: "status",
                      label: "Status",
                      align: "left",
                      color: "status_colour",
                    },
                    {
                      key: "created_at",
                      label: "Created At",
                      align: "left",
                    },
                  ]}
                  data={branchHistoryList}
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
          <Modal.Title>Branch History</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="row">
            <div className="col-lg-12 col-md-12 col-sm-12">
              <div className="p-2">
                <div className="body pt-6">
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Type</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.branch_type_name}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Branch Name</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.branch_name}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Email</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.branch_email}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Phone</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.branch_ful_phone}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">
                        Alternate Phone
                      </span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.alternate_branch_full_phone}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Location</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.branch_location}
                      </h6>
                      <h6 className="fw-bolder mb-1 lh-base mt-2">
                        {historyModalValues?.branch_location_ar}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Address</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.branch_address}
                      </h6>
                      <h6 className="fw-bolder mb-1 lh-base mt-2">
                        {historyModalValues?.branch_address_ar}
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
                      <span className="text-muted fw-medium">Status</span>
                    </div>
                    <div className="text-end">
                      <span
                        className="mb-1 badge"
                        style={{
                          backgroundColor: historyModalValues?.status_colour,
                        }}
                      >
                        {historyModalValues?.status_name}
                      </span>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Modified By</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {historyModalValues?.modified_by_name}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Modified At</span>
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
