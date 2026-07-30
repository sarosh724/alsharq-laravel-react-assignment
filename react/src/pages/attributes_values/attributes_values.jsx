import Breadcrumb from "../../components/breadcrumb";
import { useEffect, useMemo, useState } from "react";
import { Table } from "../../components/datatable";
import { PaginationComponent } from "../../components/pagination";
import {
  useCreateAttributesValuesMutation,
  useDeleteAttributesValuesMutation,
  useEditAttributesValuesMutation,
  useGetAttributesValuesQuery,
} from "../../feature/api/attributesValuesDataApiSlice";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import { Modal } from "react-bootstrap";
import * as yup from "yup";
import { Form } from "react-router-dom";
import FormikField from "../../components/formikField";
import { useListAllAttributesQuery } from "../../feature/api/attributesDataApiSlice";
import useConfirm from "../../hooks/useConfirm";
import { useDispatch, useSelector } from "react-redux";
import UseBootstrapTooltips from "../../components/custom/use_bootstrap_tooltips";
import { Formik } from "formik";
import { setShowWebLoader } from "../../feature/slice/commonSlice";

const initialValues = {
  attribute_id: "",
  title: "",
  title_ar: "",
  color_1: "",
  color_2: "",
  color_3: "",
  multiplier_value: "",
  is_publish: "",
};

export default function AttributeValues() {
  const activePage = "Attribute Values";
  const linkHref = "/dashboard";
  const dispatch = useDispatch();

  const [attributeData, setAttributeData] = useState([]);

  const validation = yup.object().shape({
    attribute_id: yup.string().required().label("Attribute"),
    title: yup.string().required().label("Attribute Value Name in English"),
    title_ar: yup.string().required().label("Attribute Value Name in Arabic"),
    is_publish: yup.string().required().label("Attribute Value Status"),
    multiplier_value: yup
      .number()
      .label("Multiplier Value")
      .test("is-required", "Multiplier Value Is Requried", function (value) {
        if (
          (value == "" || value == null || value == undefined) &&
          value != 0 &&
          attributeData?.is_uom == 1
        ) {
          return false;
        } else if (
          (value != "" || value != null || value != undefined) &&
          attributeData?.is_uom == 1 &&
          value <= 0
        ) {
          return this.createError({
            message: "Multiplier Value Must Be Greater Than 0",
          });
        } else {
          return true;
        }
      }),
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

  /* **************** Start list Attributes ******************* */
  const attributesData = useListAllAttributesQuery();

  const attributesDataList = attributesData?.data?.data || [];
  const attributesList = attributesDataList.map((values) => ({
    value: values.id,
    label: values.title,
  }));
  /* **************** End list Attributes ******************* */
  /* **************** Start list all Attribute Values ******************* */
  const [currentPage, setCurrentPage] = useState(1);
  const [filterAttributeId, setFilterAttributeId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterKeywords, setFilterKeywords] = useState("");
  const { data: attributeValuesData, isLoading } = useGetAttributesValuesQuery({
    page: currentPage,
    attribute_id: parseInt(filterAttributeId),
    status: parseInt(filterStatus),
    keywords: filterKeywords,
  });
  const attributeValuesList = useMemo(() => {
    if (!attributeValuesData?.data.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return attributeValuesData?.data?.list;
  }, [currentPage, attributeValuesData?.data.list]);

  const pageData = useMemo(
    () => attributeValuesData?.data?.page ?? null,
    [attributeValuesData]
  );

  /* **************** End list all Attribute Values ******************* */
  /* ****************  Start Filter ****************** */
  const handleAttributeFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterAttributeId(selectedValue);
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

  const handleAttributeChange = (event) => {
    try {
      const selectedValue = event.target.value;
      const attributeData = attributesDataList.find(
        (attribute) => attribute.id === parseInt(selectedValue)
      );
      setAttributeData(attributeData);
    } catch (error) {
      handleApiErrors(error);
    }
  };

  /* **************** Start Delete Attribute Values ******************* */

  const { showSimpleConfirm } = useConfirm({
    title: "Delete Attribute Value?",
    text: "Are you sure you want to delete this attribute value?",
    confirmButtonText: "Yes, delete attribute value!",
    cancelButtonText: "Cancel",
  });

  const [handleDeleteDataApi] = useDeleteAttributesValuesMutation();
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
  /* **************** End Delete Attribute Values ******************* */

  /* **************** Start Create Attribute Values ******************* */
  const [handleCreateDataApi] = useCreateAttributesValuesMutation();
  const handleCreateFormSubmitFunction = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        attribute_id: parseInt(body.attribute_id),
        multiplier_value:
          attributeData?.is_uom == 1 ? parseFloat(body.multiplier_value) : null,
        color_1: attributeData?.is_color == 1 ? body.color_1 : "",
        color_2: attributeData?.is_color == 1 ? body.color_2 : "",
        color_3: attributeData?.is_color == 1 ? body.color_3 : "",
        is_publish: parseInt(body.is_publish),
      };
      const resp = await handleCreateDataApi(updatedBody).unwrap();
      handleApiSuccess(resp);
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
      setAttributeData(() => []);
    }
  };
  /* **************** End Create  Attribute Values ******************* */

  /* **************** Start Edit Attribute Values ******************* */
  const [editValues, setEditValues] = useState({
    attribute_id: "",
    title: "",
    title_ar: "",
    color_1: "",
    color_2: "",
    color_3: "",
    multiplier_value: "",
    is_publish: "",
  });
  const handleOpenModal = (values) => {
    setEditValues(values);
    handleEditModelShow();
  };
  const onEditDataDetailsHandler = (d) => {
    handleOpenModal({
      attribute_id: d?.attribute_id || "",
      id: d?.id || "",
      title: d?.title || "",
      title_ar: d?.title_ar || "",
      color_1: d?.color_1 || "",
      color_2: d?.color_2 || "",
      color_3: d?.color_3 || "",
      multiplier_value: d?.multiplier_value || "",
      is_publish: d?.is_publish || "",
    });

    handleAttributeChange({
      target: { value: d?.attribute_id },
    });
  };
  const [handleEditDataApi] = useEditAttributesValuesMutation();
  const DataUpdateFormSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        attribute_id: parseInt(body.attribute_id),
        id: parseInt(body.id),
        color_1: attributeData?.is_color == 1 ? body.color_1 : "",
        color_2: attributeData?.is_color == 1 ? body.color_2 : "",
        color_3: attributeData?.is_color == 1 ? body.color_3 : "",
        multiplier_value:
          attributeData?.is_uom == 1 ? parseFloat(body.multiplier_value) : null,
        is_publish: parseInt(body.is_publish),
      };
      const resp = await handleEditDataApi(updatedBody).unwrap();
      handleApiSuccess(resp);
      handleEditModelClose();
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
      setAttributeData(() => []);
    }
  };
  /* **************** end Edit Attribute Values ******************* */

  function resetFilters() {
    setFilterAttributeId("");
    setFilterStatus("");
    setFilterKeywords("");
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
              <h4 className="card-title mb-3">Attribute Value List</h4>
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
                      Create Attribute Value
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
                  Note: Add attribute values (e.g., Red, Green, Blue for color)
                  for item variations like color, size, or material in this
                  module. Each combination creates a unique SKU and Barcode for
                  accurate inventory, pricing, and tracking.
                </span>
              </div>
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
                  attribute: filterAttributeId || "",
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
                            <label htmlFor="attribute" className="form-label">
                              Attribute
                            </label>
                            <FormikField
                              name="attribute"
                              type="select"
                              placeholder="All Attributes"
                              onChange={handleAttributeFilter}
                              options={attributesList}
                            />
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

            <Table
              headCells={[
                { key: "sel_id", label: "#", align: "left" },
                {
                  key: "attribute_name",
                  label: "Attribute",
                  align: "left",
                },
                {
                  key: "title",
                  label: "Attribute Value Name",
                  align: "left",
                },
                {
                  key: "title_ar",
                  label: "Attribute Value Name in Arabic",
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
              data={attributeValuesList}
              onDeleteHandler={onDeleteDataHandler}
              onEditHandler={onEditDataDetailsHandler}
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
          setAttributeData(() => []);
          handleAddModelClose();
        }}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-plus me-1"></i>
            Create Attribute Value{" "}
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
                          data-bs-title="Choose Attribute"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="attribute_id" className="form-label">
                          Attribute <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="attribute_id"
                          id="attribute_id"
                          className=""
                          type="select"
                          options={attributesList}
                          onChange={handleAttributeChange}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Attribute Value Name In English"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title" className="form-label">
                          Attribute Value Name in English{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title"
                          id="title"
                          placeholder="Attribute Value Name in English *"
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
                          data-bs-title="Enter Attribute Value Name In Arabic"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title_ar" className="form-label">
                          Attribute Value Name in Arabic{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title_ar"
                          id="title_ar"
                          placeholder="Attribute Value Name in Arabic *"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    {attributeData?.is_color == 1 && (
                      <>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Choose Color 1"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="title_ar"
                              className="form-label me-2"
                            >
                              Color 1{" "}
                            </label>
                            <FormikField
                              type="color"
                              name="color_1"
                              id="color_1"
                              placeholder="Color 1 *"
                              autoComplete="off"
                              className="form-control-color"
                            />
                          </div>
                        </div>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Choose Color 2"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="title_ar"
                              className="form-label me-2"
                            >
                              Color 2{" "}
                            </label>
                            <FormikField
                              type="color"
                              name="color_2"
                              id="color_2"
                              placeholder="Color 2 *"
                              autoComplete="off"
                              className="form-control-color"
                            />
                          </div>
                        </div>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Choose Color 3"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="title_ar"
                              className="form-label me-2"
                            >
                              Color 3{" "}
                            </label>
                            <FormikField
                              type="color"
                              name="color_3"
                              id="color_3"
                              placeholder="Color 3 *"
                              autoComplete="off"
                              className="form-control-color"
                            />
                          </div>
                        </div>
                      </>
                    )}
                    {attributeData?.uom_id != null && (
                      <>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Enter Unit Of Measurement Multiplier"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="multiplier_value"
                              className="form-label"
                            >
                              Unit Of Measurement Multiplier{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <p className="alert alert-primary">
                              <i className="ti ti-info-circle me-1"></i>
                              <strong>
                                Instruction for Adding Multiplier for Attribute
                                Value
                              </strong>
                              <p>
                                <small>
                                  {`
                                  Please enter the multiplier for the attribute value to
                                  adjust the unit of measurement for the item. The
                                  multiplier determines how the item's selling price is
                                  calculated.  
                                  `}
                                </small>
                              </p>
                              <p>
                                <small>
                                  {`For example: If the attribute value is in
                                  kilograms (kg), enter a multiplier like 1 for 1 kg,
                                  1.5 for 1.5 kg, or 2 for 2 kg, etc.`}
                                </small>
                              </p>
                              <p>
                                <small>
                                  {`For example: If the attribute value
                                  is in grams (g), enter a multiplier like 0.5 for 500
                                  g, 0.25 for 250 g, or 1 for 1000 g (1 kg).`}
                                </small>
                              </p>
                              <i className="ti ti-info-circle me-1"></i>
                              <strong>
                                Calculation:The final selling price of the item
                                is calculated as:
                              </strong>
                              <p>
                                <small>
                                  {` Item's Final Selling Price = Item
                                  Selling Price x Multiplier Value `}
                                </small>
                              </p>
                              <p>
                                <small>
                                  {`Ensure the multiplier
                                  accurately reflects the unit quantity for precise
                                  pricing.`}
                                </small>
                              </p>
                            </p>
                            <FormikField
                              type="number"
                              name="multiplier_value"
                              id="multiplier_value"
                              placeholder="Multiplier Value"
                              autoComplete="off"
                              className="form-control"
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
                          data-bs-placement="right"
                          data-bs-title="Choose Attribute Value Status"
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
                    className="btn bg-danger-subtle text-danger waves-effect text-start"
                    data-bs-dismiss="modal"
                    onClick={() => {
                      setAttributeData(() => []);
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
                    Create Attribute Value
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
          setAttributeData(() => []);
          handleEditModelClose();
        }}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-edit me-1"></i>
            Update Attribute Value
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
                          data-bs-title="Choose Attribute"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="attribute_id" className="form-label">
                          Attribute <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="attribute_id"
                          id="attribute_id"
                          className=""
                          type="select"
                          options={attributesList}
                          onChange={handleAttributeChange}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Attribute Value Name In English"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title" className="form-label">
                          Attribute Value Name in English{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title"
                          id="title"
                          placeholder="Attribute Value Name in English *"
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
                          data-bs-title="Enter Attribute Value Name In Arabic"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title_ar" className="form-label">
                          Attribute Value Name in Arabic{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title_ar"
                          id="title_ar"
                          placeholder="Attribute Value Name in Arabic *"
                          autoComplete="off"
                          className="form-control"
                        />
                      </div>
                    </div>
                    {attributeData?.is_color == 1 && (
                      <>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Choose Color 1"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="title_ar"
                              className="form-label me-2"
                            >
                              Color 1{" "}
                            </label>
                            <FormikField
                              type="color"
                              name="color_1"
                              id="color_1"
                              placeholder="Color 1 *"
                              autoComplete="off"
                              className="form-control-color"
                            />
                          </div>
                        </div>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Choose Color 2"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="title_ar"
                              className="form-label me-2"
                            >
                              Color 2{" "}
                            </label>
                            <FormikField
                              type="color"
                              name="color_2"
                              id="color_2"
                              placeholder="Color 2 *"
                              autoComplete="off"
                              className="form-control-color"
                            />
                          </div>
                        </div>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Choose Color 3"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="title_ar"
                              className="form-label me-2"
                            >
                              Color 3{" "}
                            </label>
                            <FormikField
                              type="color"
                              name="color_3"
                              id="color_3"
                              placeholder="Color 3 *"
                              autoComplete="off"
                              className="form-control-color"
                            />
                          </div>
                        </div>
                      </>
                    )}
                    {attributeData?.uom_id != null && (
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <a
                            data-bs-toggle="tooltip"
                            data-bs-custom-class="custom-tooltip"
                            data-bs-placement="right"
                            data-bs-title="Enter Unit Of Measurement Multiplier"
                          >
                            <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                          </a>
                          <label
                            htmlFor="multiplier_value"
                            className="form-label"
                          >
                            Unit Of Measurement Multiplier{" "}
                            <span className="un-validation">*</span>
                          </label>
                          <p className="alert alert-primary">
                            <i className="ti ti-info-circle me-1"></i>
                            <strong>
                              Instruction for Adding Multiplier for Attribute
                              Value
                            </strong>
                            <p>
                              <small>
                                {`
                                  Please enter the multiplier for the attribute value to
                                  adjust the unit of measurement for the item. The
                                  multiplier determines how the item's selling price is
                                  calculated.  
                                  `}
                              </small>
                            </p>
                            <p>
                              <small>
                                {`For example: If the attribute value is in
                                  kilograms (kg), enter a multiplier like 1 for 1 kg,
                                  1.5 for 1.5 kg, or 2 for 2 kg, etc.`}
                              </small>
                            </p>
                            <p>
                              <small>
                                {`For example: If the attribute value
                                  is in grams (g), enter a multiplier like 0.5 for 500
                                  g, 0.25 for 250 g, or 1 for 1000 g (1 kg).`}
                              </small>
                            </p>
                            <i className="ti ti-info-circle me-1"></i>
                            <strong>
                              Calculation:The final selling price of the item is
                              calculated as:
                            </strong>
                            <p>
                              <small>
                                {` Item's Final Selling Price = Item
                                  Selling Price x Multiplier Value `}
                              </small>
                            </p>
                            <p>
                              <small>
                                {`Ensure the multiplier
                                  accurately reflects the unit quantity for precise
                                  pricing.`}
                              </small>
                            </p>
                          </p>
                          <FormikField
                            type="number"
                            name="multiplier_value"
                            id="multiplier_value"
                            placeholder="Multiplier Value"
                            autoComplete="off"
                            className="form-control"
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
                          data-bs-title="Choose Attribute Value Status"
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
                      setAttributeData(() => []);
                      handleEditModelClose();
                    }}
                  >
                    Close
                  </button>
                  <button className="btn btn-primary" onClick={handleSubmit}>
                    <i className="ti ti-edit me-1"></i>
                    Update Attribute Value
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </Modal.Body>
      </Modal>
      {/* <!-- EditModal end --> */}
    </>
  );
}
