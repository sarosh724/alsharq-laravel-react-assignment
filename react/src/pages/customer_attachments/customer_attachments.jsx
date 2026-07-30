import Breadcrumb from "../../components/breadcrumb";
import { useEffect, useMemo, useState } from "react";
import { Table } from "../../components/datatable";
import { PaginationComponent } from "../../components/pagination";
import {
  useGetCustomerAttachmentsListQuery,
  useCreateCustomerAttachmentsMutation,
  useDeleteCustomerAttachmentsMutation,
} from "../../feature/api/customerAttachmentsDataApiSlice";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import { Modal } from "react-bootstrap";
import { Formik } from "formik";
import * as yup from "yup";
import { Form } from "react-router-dom";
import FormikField from "../../components/formikField";
import { useListAllCustomerQuery } from "../../feature/api/customerDataApiSlice";
import useConfirm from "../../hooks/useConfirm";
import UseBootstrapTooltips from "../../components/custom/use_bootstrap_tooltips";
import PropTypes from "prop-types";
import { ViewUserModal } from "../user_profile/view";
import { useDispatch } from "react-redux";
import { setShowWebLoader } from "../../feature/slice/commonSlice";

const validation = yup.object().shape({
  customer_id: yup.string().required().label("Customer"),
  attachment: yup.mixed().required().label("Attachment"),
  remark: yup.string().required().label("Remark"),
});

export default function CustomerAttachments({ customerId }) {
  const activePage = "Customer Attachments";
  const linkHref = "/dashboard";
  const dispatch = useDispatch();

  const initialValues = {
    customer_id: customerId || "",
    attachment: "",
    remark: "",
  };

  /* **************** Data Add Model ******************* */
  const [showAddModel, setShowAddModel] = useState(false);
  const handleAddModelClose = () => setShowAddModel(false);
  const handleAddModelShow = () => setShowAddModel(true);
  /* **************** End Data Add Model ******************* */

  /* **************** Start list all Customer Contact ******************* */
  const [currentPage, setCurrentPage] = useState(1);
  const [filterKeywords, setFilterKeywords] = useState("");
  const [customerFilterKeywords, setCustomerFilterKeywords] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  /* **************** Start list all Customer Attachment ******************* */
  const { data: customerAttachmentData, isLoading } =
    useGetCustomerAttachmentsListQuery({
      page: currentPage,
      customer_id: customerId,
      keywords: filterKeywords,
    });
  const customerAttachmentList = useMemo(() => {
    if (!customerAttachmentData?.data.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return customerAttachmentData?.data?.list;
  }, [currentPage, customerAttachmentData?.data.list]);

  const pageData = useMemo(
    () => customerAttachmentData?.data?.page ?? null,
    [customerAttachmentData]
  );

  /* **************** End list all Customer Attachment ******************* */
  /* ****************  Start Filter ****************** */
  const handleKeywordsFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterKeywords(selectedValue);
    } catch (error) {
      handleApiErrors(error);
    }
  };
  const handleCustomerSearch = (inputValue) => {
    setCustomerFilterKeywords(inputValue);
  };
  /* **************** End Filter ***************** */
  const fetchData = async (page) => {
    try {
      setCurrentPage(page); // Update the page state
    } catch (error) {
      handleApiErrors(error);
    }
  };

  /* **************** Start Fetch Customer (Load in Select Box) ******************* */

  const { data: customerData } = useListAllCustomerQuery({
    page: 1,
    keywords: customerFilterKeywords,
  });
  const customerList = useMemo(() => {
    if (!customerData?.data?.list?.length) {
      return [];
    }
    return customerData?.data?.list?.map((values) => ({
      value: values.id,
      label:
        values.customer_name +
        " ( " +
        values.country_phone_code +
        values.phone +
        " )",
    }));
  }, [customerData?.data]);

  const mergedCustomerList = selectedCustomer
    ? [
        selectedCustomer,
        ...customerList.filter((c) => c.value !== selectedCustomer.value),
      ]
    : customerList;

  /* **************** Start Delete Customer Attachments ******************* */

  const { showSimpleConfirm } = useConfirm({
    title: "Delete Customer Attachments?",
    text: "Are you sure you want to delete this customer attachments?",
    confirmButtonText: "Yes, delete customer attachments!",
    cancelButtonText: "Cancel",
  });

  const [handledeleteDataApi] = useDeleteCustomerAttachmentsMutation();
  const onDeleteDataHandler = async (id) => {
    const confirmed = await showSimpleConfirm();
    if (confirmed) {
      try {
        dispatch(setShowWebLoader(true));
        const body = { id: id };
        const resp = await handledeleteDataApi(body).unwrap();
        handleApiSuccess(resp);
      } catch (error) {
        handleApiErrors(error);
      } finally {
        dispatch(setShowWebLoader(false));
      }
    }
  };
  /* **************** End Delete Customer Attachments ******************* */

  /* **************** Start Create Customer Attachments ******************* */
  const [handleCreateDataApi] = useCreateCustomerAttachmentsMutation();

  const handleCreateFormSubmitFunction = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const formData = new FormData();
      for (const [key, value] of Object.entries(body)) {
        if (key === "attachment" && value) {
          formData.append(key, value);
        } else if (key === "customer_id") {
          formData.append(key, parseInt(value));
        } else {
          formData.append(key, value);
        }
      }
      const resp = await handleCreateDataApi(formData).unwrap();
      handleApiSuccess(resp);
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };
  /* **************** End Create  Customer Attachments ******************* */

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

  /* **************** Web Loader  *********************** */

  useEffect(() => {
    dispatch(setShowWebLoader(isLoading));
  }, [isLoading, dispatch]);

  /* **************** End Web Loader  ******************* */

  return (
    <>
      <div className={!customerId && "container-fluid mw-100"}>
        {!customerId && (
          <Breadcrumb activePage={activePage} linkHref={linkHref} />
        )}
        <div className="card w-100 border position-relative overflow-hidden">
          <div className="px-4 py-3 border-bottom">
            <div className="d-sm-flex align-items-center justify-space-between">
              <h4 className="card-title mb-3">Customer Attachments List</h4>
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
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleAddModelShow}
                    >
                      <i className="ti ti-plus me-1"></i>
                      Add Attachment
                    </button>
                  </li>
                </ol>
              </nav>
            </div>
          </div>
          <div className="card-body p-4">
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
                // {
                //   key: "customer_code",
                //   label: "Customer Code",
                //   align: "left",
                //   linkTo: (row) => ({
                //     to: `/viewCustomer/${row.customer_id}`,
                //   }),
                // },
                // {
                //   key: "customer_name",
                //   label: "Customer Name",
                //   align: "left",
                // },
                {
                  key: "file_name",
                  src: "file_path",
                  dataText: "View",
                  label: "File",
                  fancyBox: true,
                  linkTo: (row) => ({
                    to: row.file_path,
                    newTab: true,
                  }),
                  align: "left",
                },
                {
                  key: "remark",
                  label: "Remark",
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
                  key: "created_at",
                  label: "Created At",
                  align: "left",
                },
              ]}
              data={customerAttachmentList}
              onDeleteHandler={onDeleteDataHandler}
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

      {/* <!-- Create Modal --> */}

      {/* start modified by user modal */}
      {showModifiedByModal && (
        <ViewUserModal
          user={selectedModifiedById}
          onClose={closeModifiedByModal}
        />
      )}
      {/* end modified by user modal */}

      <Modal
        show={showAddModel}
        onHide={handleAddModelClose}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-plus me-1"></i>
            Create Customer Attachments
          </Modal.Title>{" "}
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
                <UseBootstrapTooltips reinitialize={showAddModel} />
                <div className="modal-body">
                  <div className="row">
                    {!customerId && (
                      <>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="bottom"
                              data-bs-title="Choose Customer"
                            >
                              <i className="ti ti-info-circle fs-5 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label htmlFor="customer_id" className="form-label">
                              Customer <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              name="customer_id"
                              id="customer_id"
                              className=""
                              type="select"
                              options={mergedCustomerList}
                              onChange={(option) => {
                                if (option && option.label) {
                                  setSelectedCustomer(option);
                                } else if (option && option.target) {
                                  const found = mergedCustomerList.find(
                                    (c) => c.value == option.target.value,
                                  );
                                  if (found) setSelectedCustomer(found);
                                }
                              }}
                              onInputChange={handleCustomerSearch}
                            />
                          </div>
                        </div>
                      </>
                    )}
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="bottom"
                          data-bs-title="Choose Customer Attachment File"
                        >
                          <i className="ti ti-info-circle fs-5 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="attachment" className="form-label">
                          Attachment <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="file"
                          name="attachment"
                          id="attachment"
                          placeholder="Attachment *"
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
                          data-bs-title="Enter Remark"
                        >
                          <i className="ti ti-info-circle fs-5 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="remark" className="form-label">
                          Remark <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="textarea"
                          name="remark"
                          id="remark"
                          placeholder="Remark *"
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
                    className="btn bg-danger-subtle text-danger  waves-effect text-start"
                    data-bs-dismiss="modal"
                    onClick={handleAddModelClose}
                  >
                    Close
                  </button>
                  <button
                    className="btn btn-primary"
                    type="submit"
                    onClick={handleSubmit}
                  >
                    <i className="ti ti-plus me-1"></i>
                    Create Customer Attachments
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </Modal.Body>
      </Modal>
      {/* <!-- Create Modal end --> */}
    </>
  );
}

// Define prop types
CustomerAttachments.propTypes = {
  customerId: PropTypes.number,
};
