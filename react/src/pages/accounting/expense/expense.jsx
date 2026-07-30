import Breadcrumb from "../../../components/breadcrumb";
import { useEffect, useMemo, useRef, useState } from "react";
import { PaginationComponent } from "../../../components/pagination";
import { Table } from "../../../components/datatable";
import { Modal } from "react-bootstrap";
import { Form } from "react-router-dom";
import { Formik } from "formik";
import FormikField from "../../../components/formikField";
import * as yup from "yup";
import { handleApiSuccess } from "../../../hooks/handleApiSucess";
import { handleApiErrors } from "../../../hooks/handleApiErrors";
import { useDispatch, useSelector } from "react-redux";
import UseBootstrapTooltips from "../../../components/custom/use_bootstrap_tooltips";
import { setShowWebLoader } from "../../../feature/slice/commonSlice";
// import { useGetShopBranchsQuery } from "../../../feature/api/branchDataApiSlice";
import {
  useAllPaymentSubTypeListQuery,
  useCreatePaymentMutation,
  useExpensePaymentListQuery,
  useGetOtherExpensePaymentTypesQuery,
  useUpdatePaymentMutation,
} from "../../../feature/api/paymentDataApiSlice";
import { ViewUserModal } from "../../user_profile/view";
import DeleteExpenseModal from "./delete_expense";
import BranchDetailsModal from "../../branch/branch_details_modal/branch_details_modal";

const initialValues = {
  branch_id: "",
  payment_type_id: "",
  expense_sub_type: "",
  payment_method: "",
  remark: "",
  attachment: "",
  amount: "",
  transaction_fee: "",
  transaction_id: "",
};

export default function Expense() {
  const activePage = "Expense";
  const linkHref = "/dashboard";
  const dispatch = useDispatch();

  const currentFormValuesRef = useRef({});
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [hideBranchField, setHideBranchField] = useState(false);

  const validation = yup.object().shape({
    branch_id: yup
      .string()
      .label("Branch")
      .test("is-required", "Branch is required", function (value) {
        if (
          (value === "" || value == null || value === undefined) &&
          (selectedBranchId === "" ||
            selectedBranchId == null ||
            selectedBranchId === undefined)
        ) {
          return false;
        } else {
          return true;
        }
      }),
    expense_sub_type: yup.string().required().label("Expense Sub Type"),
    payment_method: yup.string().required().label("Payment Method"),
    remark: yup.string().required().label("Reamrk"),
    attachment: yup.mixed().label("Attachment"),
    amount: yup
      .number()
      .required()
      .label("Amount")
      .test("greater-than-0", function (value) {
        if (value <= 0) {
          return this.createError({
            message: `Amount must be greater than to zero (0)`,
          });
        }
        return true;
      }),
    transaction_fee: yup
      .number()
      .label("Transaction Fee")
      .test("greater-than-0", function (value) {
        if (value <= 0) {
          return this.createError({
            message: `Transaction Fee must be greater than to zero (0)`,
          });
        }
        return true;
      }),
  });

  const isBranchFilterActive = useSelector(
    (state) => state.authState.is_branch_filter_active
  );

  const user = useSelector((state) => state.authState.user);

  const [paymentTypeId, setPaymentTypeId] = useState(null);
  const paymentTypes = useGetOtherExpensePaymentTypesQuery();

  const paymentTypesData = paymentTypes?.data?.data || [];
  const paymentTypesList =
    paymentTypesData.map((values) => ({
      value: values.id,
      label: values.type,
    })) || [];

  /* **************** Data Add Modal ******************* */
  const [showAddModal, setShowAddModal] = useState(false);
  const handleAddModalClose = () => setShowAddModal(false);
  const handleAddModalShow = () => setShowAddModal(true);
  /* **************** End Data Add Modal ******************* */

  /* **************** Data Edit Modal ******************* */
  const [showEditModal, setShowEditModal] = useState(false);
  const handleEditModalClose = () => setShowEditModal(false);
  const handleEditModalShow = () => setShowEditModal(true);
  /* **************** End Data Edit Modal ******************* */
  /* **************** Start list all Expenses ******************* */
  const [currentPage, setCurrentPage] = useState(1);

  const [filterBranchId, setFilterBranchId] = useState(null);
  const [filterPaymentType, setFilterPaymentType] = useState(null);
  const [filterPaymentSubType, setFilterPaymentSubType] = useState(null);

  const [filterPaymentMethod, setFilterPaymentMethod] = useState(null);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterKeywords, setFilterKeywords] = useState("");
  let {
    data: paymentList,
    isLoading: isPaymentListLoading,
    refetch: refetchPayment,
  } = useExpensePaymentListQuery(
    {
      branch_id:
        (isBranchFilterActive ? user?.branch_id : null) ||
        parseInt(filterBranchId),
      type: parseInt(filterPaymentType),
      sub_type: parseInt(filterPaymentSubType),
      payment_method: parseInt(filterPaymentMethod),
      //   created_by:  parseInt(filterCreatedBy),
      keywords: filterKeywords,
      page: currentPage,
    },
    { skip: false, refetchOnFocus: true }
  );

  const paymentListData = useMemo(() => {
    if (!paymentList?.data?.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return paymentList?.data?.list;
  }, [currentPage, paymentList?.data?.list]);

  const pageData = useMemo(
    () => paymentList?.data?.page ?? null,
    [paymentList]
  );
  /* **************** End list all Brands ******************* */

  const handleBranchChange = (e) => {
    setSelectedBranchId(e.target.value);
  };

  /* ****************  Start Filter ****************** */
  const handleBranchFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterBranchId(selectedValue);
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
  const handlePaymentMethodFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterPaymentMethod(selectedValue);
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
  const fetchData = async (page) => {
    try {
      setCurrentPage(page); // Update the page state
    } catch (error) {
      handleApiErrors(error);
    }
  };
  const branchListResp = useGetShopBranchsQuery();
  const branchList = branchListResp.data?.data || [];
  const branchesList = branchList.map((values) => ({
    value: values.id,
    label: values.branch_name + " (" + values.branch_type_name + ")",
  }));

  // Auto-select branch if user is related to a branch and have limited access to shop
  useEffect(() => {
    if (isBranchFilterActive) {
      setSelectedBranchId(user?.branch_id);
      setHideBranchField(true);
      currentFormValuesRef.current.branch_id = user?.branch_id;
    }
  }, [isBranchFilterActive, user]);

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

  const paymentSubTypeData = useAllPaymentSubTypeListQuery(
    {
      payment_type_id: parseInt(paymentTypeId),
    },
    { skip: !paymentTypeId }
  );

  const paymentSubTypeList = useMemo(() => {
    if (!paymentSubTypeData?.data?.data?.length) {
      return [];
    }
    return paymentSubTypeData?.data?.data.map((pt) => ({
      value: pt?.id,
      label: pt?.sub_type,
    }));
  }, [paymentSubTypeData?.data?.data]);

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

  function handlePaymentTypeChange(e) {
    setPaymentTypeId(e.target.value);
  }

  /* **************** Start Create ******************* */
  const [handleCreateDataApi] = useCreatePaymentMutation();
  const handleCreateFormSubmitFunction = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const formData = new FormData();

      formData.append("branch_id", parseInt(selectedBranchId));
      formData.append("type", parseInt(paymentTypeId));
      formData.append("sub_type", parseInt(body.expense_sub_type));
      formData.append("payment_method", parseInt(body.payment_method));

      formData.append("amount", parseFloat(body.amount));
      formData.append(
        "transaction_fee",
        parseFloat(Number(body.transaction_fee))
      );
      formData.append("transaction_id", body.transaction_id);
      formData.append("attachment", body.attachment);
      formData.append("remark", body.remark);

      const resp = await handleCreateDataApi(formData).unwrap();
      handleApiSuccess(resp);
      handleAddModalClose();
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };
  /* **************** End Create  ******************* */

  const [editValues, setEditValues] = useState({
    branch_id: "",
    payment_id: "",
    payment_type_id: "",
    expense_sub_type: "",
    payment_method: "",
    remark: "",
    attachment: "",
    amount: "",
    transaction_fee: "",
    transaction_id: "",
  });
  const handleOpenModal = (values) => {
    setEditValues(values);
    handleEditModalShow();
  };

  const onEditDataDetailsHandler = (d) => {
    handleOpenModal({
      branch_id: d?.branch_id || "",
      payment_id: d?.id || "",
      payment_type_id: d?.type || "",
      expense_sub_type: d?.sub_type || "",
      payment_method: d?.payment_method || "",
      remark: d?.remark || "",
      attachment: "",
      amount: d?.amount || "",
      transaction_fee: d?.transaction_fee || "",
      transaction_id: d?.transaction_id || "",
    });

    setPaymentTypeId(d?.type);
    setSelectedBranchId(d?.branch_id);
  };
  const [handleEditDataApi] = useUpdatePaymentMutation();
  const DataUpdateFormSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const formData = new FormData();
      formData.append("branch_id", parseInt(selectedBranchId));
      formData.append("type", parseInt(body.payment_type_id));
      formData.append("sub_type", parseInt(body.expense_sub_type));
      formData.append("payment_method", parseInt(body.payment_method));
      formData.append("amount", parseFloat(body.amount));
      formData.append(
        "transaction_fee",
        parseFloat(Number(body.transaction_fee))
      );
      formData.append("transaction_id", body.transaction_id);
      formData.append("attachment", body.attachment);
      formData.append("remark", body.remark);
      formData.append("payment_id", parseInt(body.payment_id));
      const resp = await handleEditDataApi(formData).unwrap();
      handleApiSuccess(resp);
      handleEditModalClose();
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

  function resetFilters() {
    setFilterStatus("");
    setFilterPaymentType(null);
    setFilterPaymentSubType(null);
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
  const [selectedPaymentData, setSelectedPaymentData] = useState([]);

  const [showDeleteExpenseModal, setShowDeleteExpenseModal] = useState(false);
  const handleDeleteExpenseModalClose = () => {
    setSelectedPaymentData([]);
    setShowDeleteExpenseModal(false);
  };
  const handleDeleteExpenseModalShow = (data) => {
    setSelectedPaymentData(data);
    setShowDeleteExpenseModal(true);
  };

  // start branch modal functionality
  const [showBranchModal, setShowBranchModal] = useState(false);

  const openBranchModal = (branchId) => {
    setSelectedBranchId(branchId);
    setShowBranchModal(true);
  };

  const closeBranchModal = () => {
    setShowBranchModal(false);
    setSelectedBranchId(null);
  };

  // end branch modal functionality

  /* **************** Web Loader  ******************* */
  useEffect(() => {
    dispatch(setShowWebLoader(isPaymentListLoading));
  }, [isPaymentListLoading, dispatch]);
  /* **************** End Web Loader  ******************* */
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
                    <h4 className="card-title mb-3">Expense List</h4>
                    <nav aria-label="breadcrumb" className="ms-auto">
                      <ol className="breadcrumb d-flex justify-content-between align-items-center">
                        <li className="breadcrumb-item" aria-current="page">
                          <button
                            className="btn bg-primary-subtle text-primary"
                            type="button"
                            data-bs-toggle="offcanvas"
                            data-bs-target="#offcanvasWithBothOptionseExpense"
                            aria-controls="offcanvasWithBothOptionseExpense"
                          >
                            <i className="ti ti-filter fs-4 me-2"></i>
                            Filters
                          </button>
                        </li>
                        <li className="breadcrumb-item" aria-current="page">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={handleAddModalShow}
                          >
                            <i className="ti ti-plus me-1"></i>
                            Add Expense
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
                    id="offcanvasWithBothOptionseExpense"
                    aria-labelledby="offcanvasWithBothOptionseExpenseLabel"
                  >
                    <div className="offcanvas-header">
                      <h5
                        className="offcanvas-title"
                        id="offcanvasWithBothOptionseExpenseLabel"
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
                        payment_type: filterPaymentType || "",
                        payment_sub_type: filterPaymentSubType || "",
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
                              <div className="row">
                                <div className="col-12">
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
                                {!isBranchFilterActive && (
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
                                <div className="mt-2 col-12">
                                  <label
                                    htmlFor="payment_method"
                                    className="form-label"
                                  >
                                    Payment Method
                                  </label>
                                  <FormikField
                                    name="payment_method"
                                    type="select"
                                    placeholder="All Payment Methods"
                                    onChange={handlePaymentMethodFilter}
                                    options={paymentMethodList}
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
                        key: "payment_unique_no",
                        label: "Payment No.",
                        align: "left",
                      },
                      {
                        key: "branch_name",
                        label: "Branch",
                        align: "left",
                        openModal: (row) => ({
                          modal: () => openBranchModal(row.branch_id),
                        }),
                      },
                      {
                        key: "transaction_name",
                        label: "Transaction",
                        align: "left",
                      },
                      {
                        key: "type_name",
                        label: "Type",
                        align: "left",
                      },
                      {
                        key: "sub_type_name",
                        label: "Sub Type",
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
                        key: "attachment",
                        src: "attachment",
                        dataText: "View Attachment",
                        label: "Attachment",
                        linkTo: (row) => ({
                          to: row.attachment,
                          newTab: true,
                        }),
                        fancyBox: true,
                        align: "left",
                      },
                      {
                        key: "payment_status_name",
                        key_id: "payment_status",
                        label: "Status",
                        align: "left",
                        color: "status_colour",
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
                    data={paymentListData}
                    onEditHandler={onEditDataDetailsHandler}
                    customActions={[
                      {
                        label: "Delete",
                        icon: "ti ti-trash",
                        handler: (row) => handleDeleteExpenseModalShow(row),
                        display: () => true,
                      },
                    ]}
                  />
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

      {/* <!-- Create Modal --> */}

      <Modal
        show={showAddModal}
        onHide={handleAddModalClose}
        backdrop="static"
        // keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-plus me-1"></i>
            Expense
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Formik
            initialValues={initialValues}
            validationSchema={validation}
            onSubmit={handleCreateFormSubmitFunction}
          >
            {({ handleSubmit }) => (
              <Form
                name="role-create"
                className="needs-validation"
                autoComplete="off"
                encType="multipart/form-data"
              >
                <UseBootstrapTooltips reinitialize={showAddModal} />
                <div className="modal-body">
                  <div className="row">
                    {!hideBranchField && (
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <a
                            data-bs-toggle="tooltip"
                            data-bs-custom-class="custom-tooltip"
                            data-bs-placement="right"
                            data-bs-title="Choose Branch To Filter Product"
                          >
                            <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                          </a>
                          <label htmlFor="branch_id" className="form-label">
                            Branch <span className="un-validation">*</span>
                          </label>
                          <FormikField
                            name="branch_id"
                            id="branch_id"
                            className=""
                            type="select"
                            options={branchesList}
                            onChange={handleBranchChange}
                          />
                        </div>
                      </div>
                    )}
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Choose Payment Type"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="payment_type_id" className="form-label">
                          Payment Type <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="payment_type_id"
                          id="payment_type_id"
                          className=""
                          type="select"
                          options={paymentTypesList}
                          onChange={handlePaymentTypeChange}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Choose Expense Sub Type"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label
                          htmlFor="expense_sub_type"
                          className="form-label"
                        >
                          Expense Sub Type{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="expense_sub_type"
                          id="expense_sub_type"
                          className=""
                          type="select"
                          options={paymentSubTypeList}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Choose Payment Method"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="payment_method" className="form-label">
                          Payment Method{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="payment_method"
                          id="payment_method"
                          className=""
                          type="select"
                          options={paymentMethodList}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Expense Amount"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="amount" className="form-label">
                          Expense Amount{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="number"
                          name="amount"
                          id="amount"
                          placeholder="Expense Amount *"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Transaction Fee"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="transaction_fee" className="form-label">
                          Transaction Fee{" "}
                        </label>
                        <FormikField
                          type="number"
                          name="transaction_fee"
                          id="transaction_fee"
                          placeholder="Transaction Fee"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Transaction ID"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="transaction_id" className="form-label">
                          Transaction ID{" "}
                        </label>
                        <FormikField
                          type="text"
                          name="transaction_id"
                          id="transaction_id"
                          placeholder="Transaction ID"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="bottom"
                          data-bs-title="Choose Attachment"
                        >
                          <i className="ti ti-info-circle fs-5 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="attachment" className="form-label">
                          Attachment
                        </label>
                        <FormikField
                          type="file"
                          name="attachment"
                          id="attachment"
                          placeholder="Attachment"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Expense remark"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="remark" className="form-label">
                          Remark <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="textarea"
                          name="remark"
                          id="remark"
                          placeholder="Expense remark *"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn bg-danger-subtle text-danger  waves-effect text-start "
                    data-bs-dismiss="modal"
                    onClick={handleAddModalClose}
                  >
                    Close
                  </button>
                  <button
                    className="btn btn-primary"
                    type="submit"
                    onClick={handleSubmit}
                  >
                    <i className="ti ti-plus me-1"></i>
                    Add Expense
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </Modal.Body>
      </Modal>
      {/* <!-- Create Modal end --> */}

      {/* <!-- EditModal --> */}

      <Modal
        show={showEditModal}
        onHide={handleEditModalClose}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-edit me-1"></i>
            Update Expense
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Formik
            initialValues={editValues}
            enableReinitialize
            validationSchema={validation}
            onSubmit={DataUpdateFormSubmit}
          >
            {({ handleSubmit }) => (
              <Form
                name="role-update"
                className="needs-validation"
                autoComplete="off"
                encType="multipart/form-data"
              >
                <UseBootstrapTooltips reinitialize={showEditModal} />
                <FormikField
                  type="hidden"
                  name="payment_id"
                  id="payment_id"
                  autoComplete="off"
                  className="form-control"
                />
                <div className="modal-body">
                  <div className="row">
                    {!hideBranchField && (
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <a
                            data-bs-toggle="tooltip"
                            data-bs-custom-class="custom-tooltip"
                            data-bs-placement="right"
                            data-bs-title="Choose Branch To Filter Product"
                          >
                            <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                          </a>
                          <label htmlFor="branch_id" className="form-label">
                            Branch <span className="un-validation">*</span>
                          </label>
                          <FormikField
                            name="branch_id"
                            id="branch_id"
                            className=""
                            type="select"
                            options={branchesList}
                            onChange={handleBranchChange}
                          />
                        </div>
                      </div>
                    )}
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Choose Payment Type"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="payment_type_id" className="form-label">
                          Payment Type <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="payment_type_id"
                          id="payment_type_id"
                          className=""
                          type="select"
                          options={paymentTypesList}
                          onChange={handlePaymentTypeChange}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Choose Expense Sub Type"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label
                          htmlFor="expense_sub_type"
                          className="form-label"
                        >
                          Expense Sub Type{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="expense_sub_type"
                          id="expense_sub_type"
                          className=""
                          type="select"
                          options={paymentSubTypeList}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Choose Payment Method"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="payment_method" className="form-label">
                          Payment Method{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="payment_method"
                          id="payment_method"
                          className=""
                          type="select"
                          options={paymentMethodList}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Expense Amount"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="amount" className="form-label">
                          Expense Amount{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="number"
                          name="amount"
                          id="amount"
                          placeholder="Expense Amount *"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Transaction Fee"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="transaction_fee" className="form-label">
                          Transaction Fee{" "}
                        </label>
                        <FormikField
                          type="number"
                          name="transaction_fee"
                          id="transaction_fee"
                          placeholder="Transaction Fee"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Transaction ID"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="transaction_id" className="form-label">
                          Transaction ID{" "}
                        </label>
                        <FormikField
                          type="text"
                          name="transaction_id"
                          id="transaction_id"
                          placeholder="Transaction ID"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="bottom"
                          data-bs-title="Choose Attachment"
                        >
                          <i className="ti ti-info-circle fs-5 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="attachment" className="form-label">
                          Attachment
                        </label>
                        <FormikField
                          type="file"
                          name="attachment"
                          id="attachment"
                          placeholder="Attachment"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Expense remark"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="remark" className="form-label">
                          Remark <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="textarea"
                          name="remark"
                          id="remark"
                          placeholder="Expense remark *"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn bg-danger-subtle text-danger waves-effect text-start ClassModel"
                    data-bs-dismiss="modal"
                    onClick={handleEditModalClose}
                  >
                    Close
                  </button>
                  <button className="btn btn-primary" onClick={handleSubmit}>
                    <i className="ti ti-edit me-1"></i>
                    Update Expense
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </Modal.Body>
      </Modal>
      {/* <!-- EditModal end --> */}

      {/* start modified by user modal */}
      {showModifiedByModal && (
        <ViewUserModal
          user={selectedModifiedById}
          onClose={closeModifiedByModal}
        />
      )}
      {/* end modified by user modal */}

      {showDeleteExpenseModal && (
        <DeleteExpenseModal
          paymentData={selectedPaymentData}
          refetchPayment={refetchPayment}
          onClose={() => handleDeleteExpenseModalClose()}
        />
      )}

      {/* start branch modal */}
      {showBranchModal && (
        <BranchDetailsModal
          branch={selectedBranchId}
          onClose={closeBranchModal}
        />
      )}
      {/* end branch modal */}
    </>
  );
}
