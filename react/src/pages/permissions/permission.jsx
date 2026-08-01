import { useEffect, useMemo, useState } from "react";
import Breadcrumb from "../../components/breadcrumb";
import { Table } from "../../components/datatable";
import { PaginationComponent } from "../../components/pagination";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import {
  useGetPermissionsQuery,
  useCreatePermissionMutation,
  useEditPermissionMutation,
  useDeletePermissionMutation,
} from "../../feature/api/permissionsDataApiSlice";
import { Formik } from "formik";
import { Form } from "react-router-dom";
import FormikField from "../../components/formikField";
import { useDispatch } from "react-redux";
import { setShowWebLoader } from "../../feature/slice/commonSlice";
import * as yup from "yup";
import Modal from "react-bootstrap/Modal";
import useConfirm from "../../hooks/useConfirm";
import useHasPermission from "../../hooks/useHasPermission";

const initialValues = {
  name: "",
  slug: "",
};

const slugRegex = /^[a-z0-9]+(\.[a-z0-9]+)*$/;

const validation = yup.object().shape({
  name: yup.string().required().label("Name"),
  slug: yup
    .string()
    .required()
    .matches(slugRegex, "Slug must be lowercase, dot-separated (e.g. pages.delete)")
    .label("Slug"),
});

export default function Permission() {
  const dispatch = useDispatch();
  const activePage = "Permissions";
  const linkHref = "/dashboard";

  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("permissions.create");
  const canEdit = hasPermission("permissions.edit");
  const canDelete = hasPermission("permissions.delete");

  /* **************** Add Modal ******************* */
  const [showAddModel, setShowAddModel] = useState(false);
  const handleAddModelClose = () => setShowAddModel(false);
  const handleAddModelShow = () => setShowAddModel(true);
  /* **************** End Add Modal ******************* */

  /* **************** Edit Modal ******************* */
  const [showEditModel, setShowEditModel] = useState(false);
  const handleEditModelClose = () => setShowEditModel(false);
  const handleEditModelShow = () => setShowEditModel(true);
  /* **************** End Edit Modal ******************* */

  /* **************** List Permissions ******************* */
  const [currentPage, setCurrentPage] = useState(1);
  const [filterKeywords, setFilterKeywords] = useState("");

  const { data: permissionsData, isLoading } = useGetPermissionsQuery({
    page: currentPage,
    search: filterKeywords || undefined,
  });

  const permissionsList = useMemo(() => {
    if (!permissionsData?.data?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return permissionsData.data;
  }, [currentPage, permissionsData]);

  const pageData = useMemo(
    () => ({
      totalCount: permissionsData?.meta?.total,
      pageSize: permissionsData?.meta?.per_page,
    }),
    [permissionsData]
  );
  /* **************** End List Permissions ******************* */

  /* ****************  Filter ****************** */
  const handleKeywordsFilter = (event) => {
    setFilterKeywords(event.target.value);
    setCurrentPage(1);
  };

  function resetFilters() {
    setFilterKeywords("");
    setCurrentPage(1);
  }

  const fetchData = async (page) => {
    setCurrentPage(page);
  };
  /* **************** End Filter ***************** */

  /* **************** Create Permission ******************* */
  const [handleCreatePermissionApi, { isLoading: isCreateLoading }] =
    useCreatePermissionMutation();

  const handleSubmitFunction = async (body, { resetForm }) => {
    if (!canCreate) return;
    try {
      const resp = await handleCreatePermissionApi(body).unwrap();
      handleApiSuccess(resp);
      resetForm();
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Create Permission ******************* */

  /* **************** Edit Permission ******************* */
  const [editValues, setEditValues] = useState({ id: "", name: "", slug: "" });

  const onEditPermissionHandler = (row) => {
    if (!canEdit) return;
    setEditValues({ id: row.id, name: row.name, slug: row.slug });
    handleEditModelShow();
  };

  const [handleEditPermissionApi, { isLoading: isEditLoading }] =
    useEditPermissionMutation();

  const permissionUpdateFormSubmit = async (body) => {
    if (!canEdit) return;
    try {
      const resp = await handleEditPermissionApi({
        id: body.id,
        name: body.name,
        slug: body.slug,
      }).unwrap();
      handleApiSuccess(resp);
      handleEditModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Edit Permission ******************* */

  /* **************** Delete Permission ******************* */
  const { showSimpleConfirm } = useConfirm({
    title: "Delete Permission?",
    text: "Are you sure you want to delete this permission? Any role currently using it will lose that privilege immediately.",
    confirmButtonText: "Yes, delete permission!",
    cancelButtonText: "Cancel",
  });

  const [handleDeletePermissionApi] = useDeletePermissionMutation();

  const onDeletePermissionHandler = async (id) => {
    if (!canDelete) return;
    const confirmed = await showSimpleConfirm();
    if (confirmed) {
      try {
        dispatch(setShowWebLoader(true));
        const resp = await handleDeletePermissionApi(id).unwrap();
        handleApiSuccess(resp);
      } catch (error) {
        handleApiErrors(error);
      } finally {
        dispatch(setShowWebLoader(false));
      }
    }
  };
  /* **************** End Delete Permission ******************* */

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
              <h4 className="card-title mb-3">Permission List</h4>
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
                  {canCreate && (
                    <li className="breadcrumb-item" aria-current="page">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleAddModelShow}
                      >
                        Create New Permission
                      </button>
                    </li>
                  )}
                </ol>
              </nav>
            </div>
          </div>
          <div className="card-body p-4">
            {/* filter offcanvas */}
            <div
              className="offcanvas offcanvas-end"
              data-bs-scroll="true"
              tabIndex="-1"
              id="offcanvasWithBothOptions"
              aria-labelledby="offcanvasWithBothOptionsLabel"
            >
              <div className="offcanvas-header">
                <h5 className="offcanvas-title" id="offcanvasWithBothOptionsLabel">
                  Filters
                </h5>
                <button
                  type="button"
                  className="btn-close text-reset"
                  data-bs-dismiss="offcanvas"
                  aria-label="Close"
                ></button>
              </div>
              <Formik initialValues={{ search_by_keyword: filterKeywords || "" }}>
                {(FormikProps) => (
                  <Form>
                    <div
                      className="offcanvas-body overflow-auto"
                      style={{ maxHeight: "calc(100vh - 150px)", minHeight: "calc(100vh - 150px)" }}
                    >
                      <div className="row">
                        <div className="col-12">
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
                              placeholder="Search by name..."
                              value={filterKeywords}
                            />
                            <i className="ti ti-search position-absolute top-50 start-0 translate-middle-y fs-6 text-dark ms-3"></i>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="offcanvas-footer border-top p-3">
                      <div className="d-flex justify-content-end row">
                        <div className="col-6">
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
                )}
              </Formik>
            </div>
            {/* end filter offcanvas */}

            <Table
              headCells={[
                { key: "name", label: "Name", align: "left" },
                { key: "slug", label: "Slug", align: "left" },
                { key: "created_at", label: "Created At", align: "left" },
              ]}
              data={permissionsList}
              onDeleteHandler={canDelete ? onDeletePermissionHandler : undefined}
              onEditHandler={canEdit ? onEditPermissionHandler : undefined}
            />
            <PaginationComponent
              totalCount={pageData?.totalCount}
              pageSize={pageData?.pageSize}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              onPageChange={fetchData}
            />
          </div>
        </div>
      </div>

      {/* Create Permission Modal */}
      {canCreate && (
        <Modal
          show={showAddModel}
          onHide={handleAddModelClose}
          backdrop="static"
          keyboard={false}
          aria-labelledby="staticBackdropLabel"
          aria-hidden="true"
        >
          <Modal.Header closeButton>
            <Modal.Title>Create New Permission</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={initialValues}
              validationSchema={validation}
              onSubmit={handleSubmitFunction}
            >
              {({ handleSubmit }) => (
                <Form
                  name="permission-create"
                  className="needs-validation"
                  autoComplete="off"
                >
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="name" className="form-label">
                            Name:
                          </label>
                          <FormikField
                            type="text"
                            name="name"
                            id="name"
                            placeholder="e.g. Delete Pages"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="slug" className="form-label">
                            Slug:
                          </label>
                          <FormikField
                            type="text"
                            name="slug"
                            id="slug"
                            placeholder="e.g. pages.delete"
                            autoComplete="off"
                            className="form-control"
                          />
                          <small className="text-muted">
                            Lowercase, dot-separated. Used by routes/middleware, e.g.
                            <code> pages.delete</code>.
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn bg-danger-subtle text-danger waves-effect text-start"
                      data-bs-dismiss="modal"
                      onClick={handleAddModelClose}
                    >
                      Close
                    </button>
                    <button
                      className="btn btn-primary"
                      type="submit"
                      onClick={handleSubmit}
                      disabled={isCreateLoading}
                    >
                      Create Permission
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Create Permission Modal */}

      {/* Edit Permission Modal */}
      {canEdit && (
        <Modal
          show={showEditModel}
          onHide={handleEditModelClose}
          backdrop="static"
          keyboard={false}
          aria-labelledby="staticBackdropLabel"
          aria-hidden="true"
        >
          <Modal.Header closeButton>
            <Modal.Title>Update Permission</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={editValues}
              enableReinitialize
              validationSchema={validation}
              onSubmit={permissionUpdateFormSubmit}
            >
              {({ handleSubmit }) => (
                <Form
                  name="permission-update"
                  className="needs-validation"
                  autoComplete="off"
                >
                  <FormikField type="hidden" name="id" id="id" className="form-control" />
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="name" className="form-label">
                            Name:
                          </label>
                          <FormikField
                            type="text"
                            name="name"
                            id="name"
                            placeholder="e.g. Delete Pages"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="slug" className="form-label">
                            Slug:
                          </label>
                          <FormikField
                            type="text"
                            name="slug"
                            id="slug"
                            placeholder="e.g. pages.delete"
                            autoComplete="off"
                            className="form-control"
                          />
                          <small className="text-muted">
                            Changing this may break existing route/middleware checks
                            that reference the old slug.
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn bg-danger-subtle text-danger waves-effect text-start ClassModel"
                      data-bs-dismiss="modal"
                      onClick={handleEditModelClose}
                    >
                      Close
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={handleSubmit}
                      disabled={isEditLoading}
                    >
                      Update Permission
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Edit Permission Modal */}
    </>
  );
}