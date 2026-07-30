import { useEffect, useMemo, useState } from "react";
import { Form, Formik } from "formik";
import { Table } from "../../../components/datatable";
import { PaginationComponent } from "../../../components/pagination";
// import { useGetShopBranchsQuery } from "../../../feature/api/branchDataApiSlice";
import { useExpensePaymentHistoryQuery } from "../../../feature/api/paymentHistoryDataApiSlice";
import { useDispatch, useSelector } from "react-redux";
import { handleApiErrors } from "../../../hooks/handleApiErrors";
import FormikField from "../../../components/formikField";
import { ViewUserModal } from "../../user_profile/view";
import { setShowWebLoader } from "../../../feature/slice/commonSlice";
import {
  useAllPaymentSubTypeListQuery,
  useGetOtherExpensePaymentTypesQuery,
} from "../../../feature/api/paymentDataApiSlice";
import { Breadcrumb } from "react-bootstrap";

export default function ExpensePaymentHistory({
  reference_id,
  user_type,
  user_type_reference_id,
  filters = [
    "branch",
    "payment-method",
    "user-type",
    "user-type-reference",
    "pay-currency",
    "payment-status",
    "created-by",
  ],
  filterValues,
  title = "Expense Payment History",
}) {
  const activePage = "Expense History";
  const linkHref = "/dashboard";
  const dispatch = useDispatch();
  const isBranchFilterActive = useSelector(
    (state) => state.authState.is_branch_filter_active
  );

  const user = useSelector((state) => state.authState.user);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterBranchId, setFilterBranchId] = useState(null);
  const [filterPaymentType, setFilterPaymentType] = useState(null);
  const [filterPaymentSubType, setFilterPaymentSubType] = useState(null);
  const [filterPaymentMethod, setFilterPaymentMethod] = useState(null);
  const [filterKeywords, setFilterKeywords] = useState("");

  /* **************** Start Branch List ******************* */
  const branchListResp = useGetShopBranchsQuery();
  const branchList = branchListResp.data?.data || [];
  const branchesList = branchList.map((values) => ({
    value: values.id,
    label: values.branch_name + " (" + values.branch_type_name + ")",
  }));
  /* **************** End Branch List ******************* */

  let { data: paymentHistoryList, isLoading: isPaymentHistoryListLoading } =
    useExpensePaymentHistoryQuery(
      {
        payment_id: filterValues?.payment_id || null,
        branch_id:
          (isBranchFilterActive ? user?.branch_id : null) ||
          parseInt(filterBranchId),
        user_type: user_type || null,
        user_type_reference_id: user_type_reference_id || null,
        type: filterPaymentType || null,
        sub_type: filterPaymentSubType || null,
        reference_id: reference_id || null,
        payment_method: filterPaymentMethod,
        payment_status: null,
        created_by: null,
        pay_currency_code: null,
        keywords: filterKeywords,
        page: currentPage,
      },
      { skip: false, refetchOnFocus: true }
    );

  const paymentHistoryListData = useMemo(() => {
    if (!paymentHistoryList?.data?.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return paymentHistoryList?.data?.list;
  }, [currentPage, paymentHistoryList?.data?.list]);
  const pageData = useMemo(
    () => paymentHistoryList?.data?.page ?? null,
    [paymentHistoryList]
  );

  const paymentMethodData = useSelector(
    (state) => state.commonState.paymentMethod
  );

  const paymentMethodList = useMemo(() => {
    if (!paymentMethodData?.data?.length) {
      return [];
    }
    return paymentMethodData.data
      .filter((pt) => pt?.type != 4)
      .map((pt) => ({
        value: pt?.id,
        label: pt?.payment_method,
        type: pt?.type,
      }));
  }, [paymentMethodData?.data]);

  /* ****************  Start Filter ****************** */

  const paymentTypes = useGetOtherExpensePaymentTypesQuery();

  const paymentTypesData = paymentTypes?.data?.data || [];
  const paymentTypesList =
    paymentTypesData.map((values) => ({
      value: values.id,
      label: values.type,
    })) || [];

  const filterPaymentSubTypeData = useAllPaymentSubTypeListQuery(
    {
      payment_type_id: parseInt(filterPaymentType),
    },
    { skip: !filterPaymentType }
  );

  const filterPaymentSubTypeList = useMemo(() => {
    if (!filterPaymentSubTypeData?.data?.data?.length) {
      return [];
    }
    return filterPaymentSubTypeData?.data?.data.map((pt) => ({
      value: pt?.id,
      label: pt?.sub_type,
    }));
  }, [filterPaymentSubTypeData?.data?.data]);

  const handlePaymentMethodFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterPaymentMethod(selectedValue);
    } catch (error) {
      handleApiErrors(error);
    }
  };
  const handlePaymentTypeFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterPaymentType(selectedValue);
    } catch (error) {
      handleApiErrors(error);
    }
  };
  const handlePaymentSubTypeFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterPaymentSubType(selectedValue);
    } catch (error) {
      handleApiErrors(error);
    }
  };
  const handleBranchFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterBranchId(selectedValue);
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
    setFilterBranchId(null);
    setFilterPaymentType(null);
    setFilterPaymentSubType(null);
    setFilterPaymentMethod(null);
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

  useEffect(() => {
    dispatch(setShowWebLoader(isPaymentHistoryListLoading));
  }, [isPaymentHistoryListLoading, dispatch]);

  return (
    <>
      <div className="container-fluid mw-100">
        <Breadcrumb activePage={activePage} linkHref={linkHref} />
        <div className="card w-100 position-relative overflow-hidden">
          <div className="row mt-2 p-4">
            <div className="col-lg-12 d-flex align-items-stretch">
              <div className="card w-100 border position-relative overflow-hidden mb-0">
                <div className="px-4 py-3 border-bottom">
                  <div className="d-sm-flex align-items-center justify-space-between">
                    <h4 className="card-title mb-3">Expense History List</h4>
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
                      </ol>
                    </nav>
                  </div>
                </div>

                {/* start new filter design with offcanvas */}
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
                        payment_type: filterPaymentType || "",
                        payment_sub_type: filterPaymentSubType || "",
                        branch: filterBranchId || null,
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
                                {filters.includes("branch") &&
                                  !isBranchFilterActive && (
                                    <div className="mt-2 col-12">
                                      <label
                                        htmlFor="branch"
                                        className="form-label"
                                      >
                                        Branch
                                      </label>
                                      <FormikField
                                        name="branch"
                                        type="select"
                                        placeholder="All branches"
                                        onChange={handleBranchFilter}
                                        options={branchesList}
                                      />
                                    </div>
                                  )}
                                <div className="mt-2 col-12">
                                  <label
                                    htmlFor="payment_type"
                                    className="form-label"
                                  >
                                    Payment Type
                                  </label>
                                  <FormikField
                                    name="payment_type"
                                    type="select"
                                    placeholder="All Payment Types"
                                    onChange={handlePaymentTypeFilter}
                                    options={paymentTypesList}
                                  />
                                </div>
                                <div className="mt-2 col-12">
                                  <label
                                    htmlFor="payment_sub_type"
                                    className="form-label"
                                  >
                                    Payment Sub Type
                                  </label>
                                  <FormikField
                                    name="payment_sub_type"
                                    type="select"
                                    placeholder="All Payment Sub Types"
                                    onChange={handlePaymentSubTypeFilter}
                                    options={filterPaymentSubTypeList}
                                  />
                                </div>
                                {filters.includes("payment-method") && (
                                  <div className="mt-2 col-12">
                                    <label
                                      htmlFor="payment_type"
                                      className="form-label"
                                    >
                                      Payment Method
                                    </label>
                                    <FormikField
                                      name="payment_type"
                                      type="select"
                                      placeholder="All Payment Methods"
                                      onChange={handlePaymentMethodFilter}
                                      options={paymentMethodList}
                                    />
                                  </div>
                                )}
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
                      {
                        key: "sel_id",
                        label: "#",
                        align: "left",
                      },
                      {
                        key: "payment_unique_no",
                        label: "Payment No.",
                        align: "left",
                      },
                      {
                        key: "transaction_name",
                        label: "Transaction",
                        align: "left",
                      },
                      {
                        key: "sub_type_name",
                        label: "Type",
                        align: "left",
                      },
                      {
                        key: "payment_method_name",
                        label: "Payment Method",
                        align: "left",
                      },
                      {
                        key: "amount_with_currency_code",
                        label: "Paid Amount",
                        align: "left",
                      },
                      {
                        key: "transaction_fee",
                        label: "Transaction Fee",
                        align: "left",
                      },
                      {
                        key: "transaction_id",
                        label: "transaction ID",
                        align: "left",
                      },
                      {
                        key: "remark",
                        label: "Remark",
                        align: "left",
                      },
                      {
                        key: "payment_status_name",
                        key_id: "payment_status",
                        label: "Status",
                        align: "left",
                        color: "payment_status_colour",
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
                        key: "created_at",
                        label: "Paid Date",
                        align: "left",
                      },
                    ]}
                    data={paymentHistoryListData}
                  />
                  {/* <div className="ms-2"> */}
                  <PaginationComponent
                    totalCount={pageData?.total_count}
                    pageSize={pageData?.page_size}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    onPageChange={fetchData}
                  />
                  {/* </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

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
