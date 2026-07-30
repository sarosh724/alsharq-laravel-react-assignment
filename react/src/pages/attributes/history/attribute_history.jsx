import { Form, Formik } from "formik";
import { Table } from "../../../components/datatable";
import { PaginationComponent } from "../../../components/pagination";
import FormikField from "../../../components/formikField";
import { useEffect, useMemo, useState } from "react";
import { handleApiErrors } from "../../../hooks/handleApiErrors";
import { ViewUserModal } from "../../user_profile/view";
import { setShowWebLoader } from "../../../feature/slice/commonSlice";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import TopBar from "../../../components/layout/topBar";
import { Breadcrumb } from "react-bootstrap";
import { useAttributeHistoryListQuery } from "../../../feature/api/attributesDataApiSlice";

export default function AttributeHistory() {
  const activePage = "Attribute History";
  const linkHref = "/dashboard";
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const attribute_id = parseInt(id);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState(null);
  const [filterKeywords, setFilterKeywords] = useState("");
  const { data: attributeHistoryResp, isLoading: isHistoryLoading } =
    useAttributeHistoryListQuery({
      page: currentPage,
      attribute_id: parseInt(attribute_id),
      status: parseInt(filterStatus),
      keywords: filterKeywords,
    });
  const attributeHistoryList = useMemo(() => {
    if (!attributeHistoryResp?.data?.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return attributeHistoryResp?.data?.list;
  }, [currentPage, attributeHistoryResp?.data?.list]);
  const pageData = useMemo(
    () => attributeHistoryResp?.data?.page ?? null,
    [attributeHistoryResp]
  );

  const handleKeywordsFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterKeywords(selectedValue);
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

  const generalStatuData = useSelector(
    (state) => state.commonState.generalStatus
  );
  const generalStatuDataList = generalStatuData?.data || [];
  const generalStatusList = generalStatuDataList.map((values) => ({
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
    setFilterStatus(null);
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

  /* **************** Web Loader  ******************* */
  useEffect(() => {
    dispatch(setShowWebLoader(isHistoryLoading));
  }, [isHistoryLoading, dispatch]);
  /* **************** End Web Loader  ******************* */

  return (
    <>
      {/* <div className="page-wrapper">
        <TopBar /> */}
        {/* <div className="body-wrapper"> */}
          <div className="container-fluid mw-100">
            <Breadcrumb activePage={activePage} linkHref={linkHref} />
            <div className="card w-100 position-relative overflow-hidden">
              <div className="px-4 py-3 border-bottom">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="card-title mb-3">Attribute History</h4>
                  <nav aria-label="breadcrumb" className="ms-auto">
                    <ol className="breadcrumb d-flex justify-content-between align-items-center">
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
                      <li className="breadcrumb-item" aria-current="page">
                        <Link
                          onClick={() => navigate(-1)}
                          type="button"
                          className="btn btn-outline-primary"
                        >
                          <i className="ti ti-arrow-left me-1"></i>
                          Back
                        </Link>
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
                    status: filterStatus || "",
                    search_by_keyword: filterKeywords || "",
                    // modified_by: filterModifiedBy || "",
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
                              <label htmlFor="text-srh" className="form-label">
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
                              <label htmlFor="" className="form-label">
                                Status
                              </label>
                              <FormikField
                                name="status"
                                type="select"
                                placeholder="All Statuses"
                                onChange={handleStatusFilter}
                                options={generalStatusList}
                              />
                            </div>
                            {/* <div className="mt-2 col-12">
                                    <label
                                      htmlFor="modified_by"
                                      className="form-label"
                                    >
                                      Modified By
                                    </label>
                                    <FormikField
                                      name="modified_by"
                                      type="select"
                                      placeholder="All Staff"
                                      onChange={handleModifiedByFilter}
                                      options={employeesList}
                                    />
                                  </div> */}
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
                    key: "title",
                    label: "Title",
                    align: "left",
                  },
                  {
                    key: "title_ar",
                    label: "Title Ar",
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
                data={attributeHistoryList}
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
        {/* </div> */}
      {/* </div> */}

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
