import TopBar from "../../components/layout/topBar";
import Breadcrumb from "../../components/breadcrumb";
import { Form, useNavigate } from "react-router-dom";
// import {
//   useDeleteShopBranchMutation,
//   useGetShopBranchsQuery,
// } from "../../feature/api/branchDataApiSlice";
import { Table } from "../../components/datatable";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import { useEffect, useState } from "react";
import useConfirm from "../../hooks/useConfirm";
import { useDispatch, useSelector } from "react-redux";
import { Formik } from "formik";
import FormikField from "../../components/formikField";
import { setShowWebLoader } from "../../feature/slice/commonSlice";

export default function BranchList() {
  const activePage = "Branches Master";
  const linkHref = "/dashboard";
  const dispatch = useDispatch();

  const [filterStatus, setFilterStatus] = useState(null);
  const [filterBranchType, setFilterBranchType] = useState(null);
  const [filterKeywords, setFilterKeywords] = useState("");

  const {data: branchListResp, isLoading} = useGetShopBranchsQuery({
    is_publish: parseInt(filterStatus),
    branch_type: parseInt(filterBranchType),
    keywords: filterKeywords
  });
  const branchList = branchListResp?.data || [];
  const navigation = useNavigate();

   /* ****************  Start Filter ****************** */
    const handleStatusFilter = (event) => {
      try {
        const selectedValue = event.target.value;
        setFilterStatus(selectedValue);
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
    const handleKeywordsFilter = (event) => {
      try {
        const selectedValue = event.target.value;
        setFilterKeywords(selectedValue);
      } catch (error) {
        handleApiErrors(error);
      }
    };
    /* **************** End Filter ***************** */

    /* **************** Start list Branch Status ******************* */
    const branchStatusData = useSelector((state) => state.commonState.branchStatus);
    const branchStatusDataList = branchStatusData?.data || [];
    const branchStatusList = branchStatusDataList.map((values) => ({
      value: values.id,
      label: values.status,
    }));
    /* **************** Start list Branch Status ******************* */

    /* **************** Start list Branch Types ******************* */
    const branchTypesData = useSelector((state) => state.commonState.branchTypes);
    const branchTypesDataList = branchTypesData?.data || [];
    const branchTypesList = branchTypesDataList.map((values) => ({
      value: values.id,
      label: values.branch_type,
    }));
    /* **************** Start list Branch Types ******************* */

    /* **************** Start Delete Branch Types ******************* */

    const { showSimpleConfirm } = useConfirm({
      title: 'Delete Branch?',
      text: 'Are you sure you want to delete this branch?',
      confirmButtonText: 'Yes, delete branch!',
      cancelButtonText: 'Cancel'
    });
    
    const [handledeleteBranchApi] = useDeleteShopBranchMutation();
    
    const onDeleteBranchHandler = async (id) => {
      const confirmed = await showSimpleConfirm();
      if (confirmed) {
        try {
          dispatch(setShowWebLoader(true));
          const body = { branch_id: id };
          const resp = await handledeleteBranchApi(body).unwrap();
          handleApiSuccess(resp);
          navigation("/branchList"); // Redirect to the desired page
        } catch (error) {
          handleApiErrors(error);
        } finally {
          dispatch(setShowWebLoader(false));
        }
      }
    };

    /* **************** End Delete Branch Types ******************* */
    
  const onViewBranchHandler = (d) => {
    navigation(`/viewBranch/${d.id}`);
  };

  function resetFilters() {
    setFilterKeywords("");
    setFilterStatus(null);
    setFilterBranchType(null)
  }

  /* **************** Web Loader  ******************* */
  useEffect(() => {
    dispatch(setShowWebLoader(isLoading));
  }, [isLoading, dispatch]);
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
                  <h4 className="card-title mb-0">Branch List</h4>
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
              <div className="card-body p-4">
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
                      branch_type: filterBranchType || "",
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
                                    name="search-by-keyword"
                                    onChange={handleKeywordsFilter}
                                    placeholder="Search By Keywords ..."
                                    value={filterKeywords}
                                  />
                                  <i className="ti ti-search position-absolute top-50 start-0 translate-middle-y fs-6 text-dark ms-3"></i>
                                </div>
                              </div>
                              <div className="mt-2 col-12">
                                <label htmlFor="status" className="form-label">
                                  Status
                                </label>
                                <FormikField
                                  name="status"
                                  className="mb-1"
                                  type="select"
                                  placeholder="All Statuses"
                                  onChange={handleStatusFilter}
                                  options={branchStatusList}
                                />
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
                <Table
                  headCells={[
                    { key: "sel_id", label: "#", align: "left" },
                    {
                      key: "branch_name_with_type",
                      label: "Branch Name",
                      align: "left",
                      linkTo: (row) => ({
                        to: `/viewBranch/${row.id}`,
                      }),
                    },
                    {
                      key: "branch_ful_phone",
                      label: "Branch Phone Number",
                      align: "left",
                    },
                    {
                      key: "branch_email",
                      label: "Branch Email",
                      align: "left",
                    },
                    {
                      key: "branch_location",
                      label: "Branch Location",
                      align: "left",
                    },
                    {
                      key: "status_name",
                      key_id: "status",
                      label: "Status",
                      align: "left",
                      color: "status_colour",
                    },
                  ]}
                  data={branchList}
                  onDeleteHandler={onDeleteBranchHandler}
                  // onEditHandler={onEditBranchDetailsHandler}
                  customActions={[
                    {
                      label: "View",
                      icon: "ti ti-eye",
                      handler: onViewBranchHandler,
                      display: () => true,
                    },
                  ]}
                />
              </div>
            </div>
          </div>
        {/* </div> */}
      {/* </div> */}
    </>
  );
}
