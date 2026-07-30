import Breadcrumb from "../../components/breadcrumb";
import {
  useCreateAttributesMutation,
  useDeleteAttributesMutation,
  useEditAttributesMutation,
  useGetAttributesQuery,
} from "../../feature/api/attributesDataApiSlice";
import { useEffect, useMemo, useState } from "react";
import { PaginationComponent } from "../../components/pagination";
import { Table } from "../../components/datatable";
import { Modal } from "react-bootstrap";
import { Form, useNavigate } from "react-router-dom";
import { Formik } from "formik";
import FormikField from "../../components/formikField";
import * as yup from "yup";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import { useDispatch, useSelector } from "react-redux";
import useConfirm from "../../hooks/useConfirm";
import UseBootstrapTooltips from "../../components/custom/use_bootstrap_tooltips";
import { useListAllUnitOfMeasurementQuery } from "../../feature/api/unitOfMeasurementDataApiSlice";
import { setShowWebLoader } from "../../feature/slice/commonSlice";

const initialValues = {
  title: "",
  title_ar: "",
  is_publish: "",
  is_uom: 0,
  unit_of_measurement_id: "",
  is_colour: 0,
};

export default function Attributes() {
  const activePage = "Attributes";
  const linkHref = "/dashboard";
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [hasColour, setHasColour] = useState(0);
  const [hasUnitOfMeasurement, setHasUnitOfMeasurement] = useState(0);

  const validation = yup.object().shape({
    title: yup.string().required().label("Attribute Name in English"),
    title_ar: yup.string().required().label("Attribute Name in Arabic"),
    unit_of_measurement_id: yup
      .string()
      .label("Unit Of Measurement")
      .test("is-required", "Unit Of Measurement is required", function (value) {
        if (
          (value == "" || value == null || value == undefined) &&
          hasUnitOfMeasurement == 1
        ) {
          return false;
        } else {
          return true;
        }
      }),
    is_publish: yup.string().required().label("Attribute Status"),
  });

  /* **************** Data Add Model ******************* */
  const [showAddModel, setShowAddModel] = useState(false);
  const handleAddModelClose = () => setShowAddModel(false);
  const handleAddModelShow = () => setShowAddModel(true);
  /* **************** End Data Add Model ******************* */

  /* **************** Data Edit Model ******************* */
  const [showEditModel, setShowEditModel] = useState(false);
  const handleEditModelClose = () => setShowEditModel(false);
  const handleEditModelShow = () => setShowEditModel(true);
  /* **************** End Data Edit Model ******************* */
  /* **************** Start list all Attributes ******************* */
  const [currentPage, setCurrentPage] = useState(1);

  const [filterStatus, setFilterStatus] = useState("");
  const [filterKeywords, setFilterKeywords] = useState("");
  const { data: attributesData, isLoading } = useGetAttributesQuery({
    page: currentPage,
    status: parseInt(filterStatus),
    keywords: filterKeywords,
  });
  const attributesList = useMemo(() => {
    if (!attributesData?.data.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return attributesData?.data?.list;
  }, [currentPage, attributesData?.data.list]);
  const pageData = useMemo(
    () => attributesData?.data?.page ?? null,
    [attributesData]
  );
  /* **************** End list all Attributes ******************* */

  const unitOfMeasurementData = useListAllUnitOfMeasurementQuery();
  const unitOfMeasurementDataList = unitOfMeasurementData?.data?.data || [];
  const unitOfMeasurementList = unitOfMeasurementDataList.map((values) => ({
    value: values.id,
    label: values.unit,
  }));

  function handleUnitOfMeasurementChange() {
    if (hasUnitOfMeasurement == 0) {
      setHasUnitOfMeasurement(() => 1);
    } else {
      setHasUnitOfMeasurement(() => 0);
    }
  }

  function handleColourChange() {
    if (hasColour == 0) {
      setHasColour(() => 1);
    } else {
      setHasColour(() => 0);
    }
  }

  /* ****************  Start Filter ****************** */
  const handleStatusFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterStatus(selectedValue);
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
  /* **************** Start list General Status ******************* */
  const generalStatuData = useSelector(
    (state) => state.commonState.generalStatus
  );
  const generalStatuDataList = generalStatuData?.data || [];
  const generalStatusList = generalStatuDataList.map((values) => ({
    value: values.id,
    label: values.status,
  }));
  /* **************** Start list General Status ******************* */
  /* **************** Start Create Attributes ******************* */
  const [handleCreateDataApi] = useCreateAttributesMutation();
  const handleCreateFormSubmitFunction = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        title: body.title,
        title_ar: body.title_ar,
        is_color: hasColour,
        is_uom: hasUnitOfMeasurement,
        uom_id: hasUnitOfMeasurement
          ? parseInt(body.unit_of_measurement_id)
          : null,
        is_publish: parseInt(body.is_publish),
      };
      const resp = await handleCreateDataApi(updatedBody).unwrap();
      handleApiSuccess(resp);
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
      setHasColour(() => 0);
      setHasUnitOfMeasurement(() => 0);
    }
  };
  /* **************** End Create Attributes ******************* */
  /* **************** Start Delete Attributes ******************* */

  const { showSimpleConfirm } = useConfirm({
    title: "Confirm Delete Attribute",
    text: "Are you sure you want to delete this attribute?",
    confirmButtonText: "Yes, delete attribute!",
    cancelButtonText: "Cancel",
  });

  const [handleDeleteDataApi] = useDeleteAttributesMutation();
  const onDeleteDataHandler = async (id) => {
    const confirmed = await showSimpleConfirm();
    if (confirmed) {
      try {
        dispatch(setShowWebLoader(true));
        const body = { id: id };
        const resp = await handleDeleteDataApi(body).unwrap();
        handleApiSuccess(resp);
      } catch (error) {
        handleApiErrors(error);
      } finally {
        dispatch(setShowWebLoader(false));
      }
    }
  };
  /* **************** End Delete Attributes ******************* */
  /* **************** Start Edit Attributes ******************* */
  const [editValues, setEditValues] = useState({
    id: "",
    title: "",
    title_ar: "",
    is_uom: 0,
    unit_of_measurement_id: "",
    is_colour: 0,
    is_publish: "",
  });
  const handleOpenModal = (values) => {
    setEditValues(values);
    handleEditModelShow();
  };

  const onEditDataDetailsHandler = (d) => {
    handleOpenModal({
      id: d?.id || "",
      title: d?.title || "",
      title_ar: d?.title_ar || "",
      is_uom: d?.is_uom || "",
      unit_of_measurement_id: d?.uom_id || "",
      is_colour: d?.is_colour || "",
      is_publish: d?.is_publish || "",
    });
    setHasColour(d?.is_color);
    setHasUnitOfMeasurement(d?.is_uom);
  };
  const [handleEditDataApi] = useEditAttributesMutation();
  const DataUpdateFormSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        is_color: hasColour,
        is_uom: hasUnitOfMeasurement,
        uom_id: hasUnitOfMeasurement
          ? parseInt(body.unit_of_measurement_id)
          : null,
        id: parseInt(body.id),
        is_publish: parseInt(body.is_publish),
      };
      const resp = await handleEditDataApi(updatedBody).unwrap();
      handleApiSuccess(resp);
      handleEditModelClose();
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
      setHasColour(() => 0);
      setHasUnitOfMeasurement(() => 0);
    }
  };
  /* **************** End Edit Attributes ******************* */

  function resetFilters() {
    setFilterStatus("");
    setFilterKeywords("");
  }

  function onHistoryHandler(d) {
    navigate(`/attributeHistory/${d?.id}`);
  }

  /* **************** Web Loader  ******************* */
  useEffect(() => {
    dispatch(setShowWebLoader(isLoading));
  }, [isLoading, dispatch]);

  /* **************** End Web Loader  ******************* */
  return (
    <>
      <div className="container-fluid mw-100">
        <Breadcrumb activePage={activePage} linkHref={linkHref} />
        <div className="card w-100 position-relative overflow-hidden">
          <div className="px-4 py-3 border-bottom">
            <div className="d-sm-flex align-items-center justify-space-between">
              <h4 className="card-title mb-3">Attributes List</h4>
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
                      Create Attribute
                    </button>
                  </li>
                </ol>
              </nav>
            </div>
            <div
              className="alert customize-alert alert-dismissible text-secondary alert-light-info bg-info-subtle fade show remove-close-icon mt-2"
              role="alert"
            >
              <span className="side-line bg-info"></span>
              <div className="d-flex align-items-center ">
                <i className="ti ti-info-circle fs-5 text-info me-2 flex-shrink-0"></i>
                <span className="">
                  Note: Add item variations like color, size, or material as
                  attributes in this module. Each combination generates a unique
                  SKU and Barcode for precise inventory, pricing, and tracking.
                </span>
              </div>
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
                            <label htmlFor="text-srh" className="form-label">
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
                              type="select"
                              placeholder="All Statuses"
                              onChange={handleStatusFilter}
                              options={generalStatusList}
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
                  key: "title",
                  label: "Attribute Name",
                  align: "left",
                },
                {
                  key: "title_ar",
                  label: "Attribute Name in Arabic",
                  align: "left",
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
              data={attributesList}
              onDeleteHandler={onDeleteDataHandler}
              onEditHandler={onEditDataDetailsHandler}
              customActions={[
                {
                  label: "History",
                  icon: "ti ti-history",
                  handler: onHistoryHandler,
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
      {/* <!-- Create Modal --> */}

      <Modal
        show={showAddModel}
        onHide={() => {
          setHasColour(() => 0);
          setHasUnitOfMeasurement(() => 0);
          handleAddModelClose();
        }}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-plus me-1"></i>
            Create Attribute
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
              >
                <UseBootstrapTooltips reinitialize={showAddModel} />
                <div className="modal-body">
                  <div className="row">
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Attribute Name In English"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title" className="form-label">
                          Attribute Name in English{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title"
                          id="title"
                          placeholder="Attribute Name in English *"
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
                          data-bs-title="Enter Attribute Name In Arabic"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title_ar" className="form-label">
                          Attribute Name in Arabic{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title_ar"
                          id="title_ar"
                          placeholder="Attribute Name in Arabic *"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="d-flex">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Switch On If Attribute Have Colour"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <div className="mb-3">
                          <div className="form-check form-switch">
                            <FormikField
                              name="has_colour"
                              id="has_colour"
                              className="form-check-input"
                              type="checkbox"
                              onChange={handleColourChange}
                            />
                            <label
                              htmlFor="has_colour"
                              className="form-check-label"
                            >
                              Have Colour ?
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="d-flex">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Switch On If Attribute Have Unit Of Measurement"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <div className="mb-3">
                          <div className="form-check form-switch">
                            <FormikField
                              name="has_uom"
                              id="has_uom"
                              className="form-check-input"
                              type="checkbox"
                              onChange={handleUnitOfMeasurementChange}
                            />
                            <label
                              htmlFor="has_uom"
                              className="form-check-label"
                            >
                              Have Unit Of Measurement ?
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    {hasUnitOfMeasurement == 1 && (
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <a
                            data-bs-toggle="tooltip"
                            data-bs-custom-class="custom-tooltip"
                            data-bs-placement="right"
                            data-bs-title="Choose Unit Of Measurement"
                          >
                            <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                          </a>
                          <label
                            htmlFor="unit_of_measurement_id"
                            className="form-label"
                          >
                            Unit Of Measurement{" "}
                            <span className="un-validation">*</span>
                          </label>
                          <FormikField
                            name="unit_of_measurement_id"
                            id="unit_of_measurement_id"
                            className=""
                            type="select"
                            options={unitOfMeasurementList}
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
                          data-bs-title="Choose Attribute Status"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="is_publish" className="form-label">
                          Status <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="is_publish"
                          id="is_publish"
                          className=""
                          type="select"
                          options={generalStatusList}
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
                    onClick={() => {
                      setHasColour(() => 0);
                      setHasUnitOfMeasurement(() => 0);
                      handleAddModelClose();
                    }}
                  >
                    Close
                  </button>
                  <button
                    className="btn btn-primary"
                    type="submit"
                    onClick={handleSubmit}
                  >
                    <i className="ti ti-plus me-1"></i>
                    Create Attribute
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
        show={showEditModel}
        onHide={() => {
          setHasColour(() => 0);
          setHasUnitOfMeasurement(() => 0);
          handleEditModelClose();
        }}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-edit me-1"></i>
            Update Attribute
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
              >
                <UseBootstrapTooltips reinitialize={showEditModel} />
                <FormikField
                  type="hidden"
                  name="role_id"
                  id="role_id"
                  autoComplete="off"
                  className="form-control"
                />
                <div className="modal-body">
                  <div className="row">
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Attribute Name In English"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title" className="form-label">
                          Attribute Name in English{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title"
                          id="title"
                          placeholder="Attribute Name in English *"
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
                          data-bs-title="Enter Attribute Name In Arabic"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title_ar" className="form-label">
                          Attribute Name in Arabic{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title_ar"
                          id="title_ar"
                          placeholder="Attribute Name in Arabic *"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="d-flex">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Switch On If Attribute Have Colour"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <div className="mb-3">
                          <div className="form-check form-switch">
                            <FormikField
                              name="has_colour"
                              id="has_colour"
                              className="form-check-input"
                              type="checkbox"
                              checked={hasColour == 1}
                              onChange={handleColourChange}
                            />
                            <label
                              htmlFor="has_colour"
                              className="form-check-label"
                            >
                              Have Colour ?
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="d-flex">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Switch On If Attribute Have Unit Of Measurement"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <div className="mb-3">
                          <div className="form-check form-switch">
                            <FormikField
                              name="has_uom"
                              id="has_uom"
                              className="form-check-input"
                              type="checkbox"
                              checked={hasUnitOfMeasurement == 1}
                              onChange={handleUnitOfMeasurementChange}
                            />
                            <label
                              htmlFor="has_uom"
                              className="form-check-label"
                            >
                              Have Unit Of Measurement ?
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    {hasUnitOfMeasurement == 1 && (
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <a
                            data-bs-toggle="tooltip"
                            data-bs-custom-class="custom-tooltip"
                            data-bs-placement="right"
                            data-bs-title="Choose Unit Of Measurement"
                          >
                            <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                          </a>
                          <label
                            htmlFor="unit_of_measurement_id"
                            className="form-label"
                          >
                            Unit Of Measurement{" "}
                            <span className="un-validation">*</span>
                          </label>
                          <FormikField
                            name="unit_of_measurement_id"
                            id="unit_of_measurement_id"
                            className=""
                            type="select"
                            options={unitOfMeasurementList}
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
                          data-bs-title="Choose Attribute Status"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="is_publish" className="form-label">
                          Status <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="is_publish"
                          id="is_publish"
                          className=""
                          type="select"
                          options={generalStatusList}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn bg-danger-subtle text-danger  waves-effect text-start ClassModel"
                    data-bs-dismiss="modal"
                    onClick={() => {
                      setHasColour(() => 0);
                      setHasUnitOfMeasurement(() => 0);
                      handleEditModelClose();
                    }}
                  >
                    Close
                  </button>
                  <button className="btn btn-primary" onClick={handleSubmit}>
                    <i className="ti ti-edit me-1"></i>
                    Update Attribute
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </Modal.Body>
        {/* <Modal.Footer></Modal.Footer> */}
      </Modal>
      {/* <!-- EditModal end --> */}
    </>
  );
}
