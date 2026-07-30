import Breadcrumb from "../../components/breadcrumb";
import { useEffect, useMemo, useState } from "react";
import { Table } from "../../components/datatable";
import { PaginationComponent } from "../../components/pagination";
import {
  useCreateSubCategoriesMutation,
  useDeleteSubCategoriesMutation,
  useEditSubCategoriesMutation,
  useGetSubCategoriesQuery,
} from "../../feature/api/subCategoriesDataApiSlice";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import { Modal } from "react-bootstrap";
import { Formik } from "formik";
import * as yup from "yup";
import { Form } from "react-router-dom";
import FormikField from "../../components/formikField";
import { useListAllCategoriesQuery } from "../../feature/api/categoriesDataApiSlice";
import useConfirm from "../../hooks/useConfirm";
import { useDispatch, useSelector } from "react-redux";
import UseBootstrapTooltips from "../../components/custom/use_bootstrap_tooltips";
import { setShowWebLoader } from "../../feature/slice/commonSlice";

const initialValues = {
  category_id: "",
  title: "",
  title_ar: "",
  is_publish: "",
};

const validation = yup.object().shape({
  category_id: yup.string().required().label("Category"),
  title: yup.string().required().label("Sub Category Name in English"),
  title_ar: yup.string().required().label("Sub Category Name in Arabic"),
  is_publish: yup.string().required().label("Sub Category Status"),
});

export default function SubCategories() {
  const activePage = "Subcategories";
  const linkHref = "/dashboard";
  const dispatch = useDispatch();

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

  /* **************** Start list Categories ******************* */
  const categoriesData = useListAllCategoriesQuery({
    status: 2,
  });

  const categoriesDataList = categoriesData?.data?.data || [];
  const categoriesList = categoriesDataList.map((values) => ({
    value: values.id,
    label: values.title,
  }));
  /* **************** End list Categories ******************* */
  /* **************** Start list all Sub Categories ******************* */
  const [currentPage, setCurrentPage] = useState(1);
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterKeywords, setFilterKeywords] = useState("");
  const { data: subCategoriesData, isLoading } = useGetSubCategoriesQuery({
    page: currentPage,
    category_id: parseInt(filterCategoryId),
    status: parseInt(filterStatus),
    keywords: filterKeywords,
  });
  const subCategoriesList = useMemo(() => {
    if (!subCategoriesData?.data.list?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return subCategoriesData?.data?.list;
  }, [currentPage, subCategoriesData?.data.list]);

  const pageData = useMemo(
    () => subCategoriesData?.data?.page ?? null,
    [subCategoriesData]
  );

  /* **************** End list all Sub Categories ******************* */
  /* ****************  Start Filter ****************** */
  const handleCategoryFilter = (event) => {
    try {
      const selectedValue = event.target.value;
      setFilterCategoryId(selectedValue);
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
  /* **************** Start Delete Sub Categories ******************* */

  const { showSimpleConfirm } = useConfirm({
    title: "Delete Sub Category?",
    text: "Are you sure you want to delete this sub category?",
    confirmButtonText: "Yes, delete sub category!",
    cancelButtonText: "Cancel",
  });

  const [handledeleteDataApi] = useDeleteSubCategoriesMutation();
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
  /* **************** End Delete Sub Categories ******************* */

  /* **************** Start Create Sub Categories ******************* */
  const [handleCreateDataApi] = useCreateSubCategoriesMutation();
  const handleCreateFormSubmitFunction = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        category_id: parseInt(body.category_id),
        is_publish: parseInt(body.is_publish),
      };
      const resp = await handleCreateDataApi(updatedBody).unwrap();
      handleApiSuccess(resp);
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };
  /* **************** End Create  Sub Categories ******************* */
  /* **************** Start Edit Categories ******************* */
  const [editValues, setEditValues] = useState({
    category_id: "",
    title: "",
    title_ar: "",
    is_publish: "",
  });
  const handleOpenModal = (values) => {
    setEditValues(values);
    handleEditModelShow();
  };
  const onEditDataDetailsHandler = (d) => {
    handleOpenModal({
      category_id: d?.category_id || "",
      id: d?.id || "",
      title: d?.title || "",
      title_ar: d?.title_ar || "",
      is_publish: d?.is_publish || "",
    });
  };
  const [handleEditDataApi] = useEditSubCategoriesMutation();
  const DataUpdateFormSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        category_id: parseInt(body.category_id),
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
    }
  };
  /* **************** end Edit Categories ******************* */

  function resetFilters() {
    setFilterCategoryId("");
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
              <h4 className="card-title mb-3">Sub Category List</h4>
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
                      Add Sub Category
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
                  category: filterCategoryId || "",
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
                            <label htmlFor="category" className="form-label">
                              Category
                            </label>
                            <FormikField
                              name="category"
                              type="select"
                              placeholder="All Categories"
                              onChange={handleCategoryFilter}
                              options={categoriesList}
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

            {/* end new filter design with offcanvas */}
            <Table
              headCells={[
                { key: "sel_id", label: "#", align: "left" },
                {
                  key: "main_category_name",
                  label: "Category",
                  align: "left",
                },
                {
                  key: "title",
                  label: "Sub Category",
                  align: "left",
                },
                {
                  key: "title_ar",
                  label: "Sub Category in Arabic",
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
              data={subCategoriesList}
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
        onHide={handleAddModelClose}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-plus me-1"></i>
            Create Sub Category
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
                          data-bs-title="Choose Category"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="category_id" className="form-label">
                          Category <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="category_id"
                          id="category_id"
                          className=""
                          type="select"
                          options={categoriesList}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Sub Category Name In English"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title" className="form-label">
                          Sub Category Name in English{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title"
                          id="title"
                          placeholder="Sub Category Name in English *"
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
                          data-bs-title="Enter Sub Category Name In Arabic"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="title_ar" className="form-label">
                          Sub Category Name in Arabic{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title_ar"
                          id="title_ar"
                          placeholder="Sub Category Name in Arabic *"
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
                          data-bs-title="Choose Sub Category Status"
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
                    Create Sub Category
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
        onHide={handleEditModelClose}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="ti ti-edit me-1"></i>
            Update Sub Category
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
                <FormikField
                  type="hidden"
                  name="role_id"
                  id="role_id"
                  autoComplete="off"
                  className="form-control"
                />
                <UseBootstrapTooltips reinitialize={showEditModel} />
                <div className="modal-body">
                  <div className="row">
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Choose Category"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="branch_name" className="form-label">
                          Category <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          name="category_id"
                          id="category_id"
                          className=""
                          type="select"
                          options={categoriesList}
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="mb-3">
                        <a
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Enter Sub Category Name In English"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="branch_name" className="form-label">
                          Sub Category Name in English{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title"
                          id="title"
                          placeholder="Sub Category Name in English *"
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
                          data-bs-title="Enter Sub Category Name In Arabic"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="branch_name" className="form-label">
                          Sub Category Name in Arabic{" "}
                          <span className="un-validation">*</span>
                        </label>
                        <FormikField
                          type="text"
                          name="title_ar"
                          id="title_ar"
                          placeholder="Sub Category Name in Arabic *"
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
                          data-bs-title="Choose Sub Category Status"
                        >
                          <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                        </a>
                        <label htmlFor="branch_name" className="form-label">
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
                    onClick={handleEditModelClose}
                  >
                    Close
                  </button>
                  <button className="btn btn-primary" onClick={handleSubmit}>
                    <i className="ti ti-edit me-1"></i>
                    Update Sub Category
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
