import { useEffect, useMemo, useState } from "react";
import Breadcrumb from "../../components/breadcrumb";
import { Table } from "../../components/datatable";
import { PaginationComponent } from "../../components/pagination";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import {
  useGetRolesQuery,
  useCreateRoleMutation,
  useEditRoleMutation,
  useDeleteRoleMutation,
  useAssignRolePermissionsMutation,
} from "../../feature/api/rolesDataApiSlice";
import { useGetAllPermissionsQuery } from "../../feature/api/permissionsDataApiSlice";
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
};

const validation = yup.object().shape({
  name: yup.string().required().label("Role name"),
});

export default function Role() {
  const dispatch = useDispatch();
  const activePage = "Roles";
  const linkHref = "/dashboard";

  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("roles.create");
  const canEdit = hasPermission("roles.edit");
  const canDelete = hasPermission("roles.delete");

  /* **************** Role Add Modal ******************* */
  const [showAddModel, setShowAddModel] = useState(false);
  const handleAddModelClose = () => setShowAddModel(false);
  const handleAddModelShow = () => setShowAddModel(true);
  /* **************** End Role Add Modal ******************* */

  /* **************** Role Edit Modal ******************* */
  const [showEditModel, setShowEditModel] = useState(false);
  const handleEditModelClose = () => setShowEditModel(false);
  const handleEditModelShow = () => setShowEditModel(true);
  /* **************** End Role Edit Modal ******************* */

  /* **************** Permissions Modal ******************* */
  const [showPermModel, setShowPermModel] = useState(false);
  const handlePermModelClose = () => setShowPermModel(false);
  const handlePermModelShow = () => setShowPermModel(true);
  /* **************** End Permissions Modal ******************* */

  /* **************** Start list all Roles ******************* */
  const [currentPage, setCurrentPage] = useState(1);
  const [filterKeywords, setFilterKeywords] = useState("");

  const { data: rolesData, isLoading } = useGetRolesQuery({
    page: currentPage,
    search: filterKeywords || undefined,
  });

  const rolesList = useMemo(() => {
    if (!rolesData?.data?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return rolesData.data.map((role) => ({
      ...role,
      permissions_count: role.permissions?.length ?? 0,
    }));
  }, [currentPage, rolesData]);

  const pageData = useMemo(
    () => ({
      totalCount: rolesData?.meta?.total,
      pageSize: rolesData?.meta?.per_page,
    }),
    [rolesData]
  );

  /* ****************  Start Filter ****************** */
  const handleKeywordsFilter = (event) => {
    try {
      setFilterKeywords(event.target.value);
      setCurrentPage(1);
    } catch (error) {
      handleApiErrors(error);
    }
  };

  function resetFilters() {
    setFilterKeywords("");
    setCurrentPage(1);
  }
  /* **************** End Filter ***************** */

  /* **************** Fetch data when page changes ******************* */
  const fetchData = async (page) => {
    try {
      setCurrentPage(page);
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End list all Roles ******************* */

  /* **************** Create new Role ******************* */
  const [handleCreateRoleApi, { isLoading: isCreateLoading }] =
    useCreateRoleMutation();

  const handleSubmitFunction = async (body, { resetForm }) => {
    if (!canCreate) return;
    try {
      const resp = await handleCreateRoleApi(body).unwrap();
      handleApiSuccess(resp);
      resetForm();
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Create new Role ******************* */

  /* **************** Edit Role ******************* */
  const [editValues, setEditValues] = useState({ id: "", name: "" });

  const handleOpenModal = (values) => {
    setEditValues(values);
    handleEditModelShow();
  };

  const onEditRoleDetailsHandler = (d) => {
    if (!canEdit) return;
    handleOpenModal({
      id: d?.id || "",
      name: d?.name || "",
    });
  };

  const [handleEditRoleApi, { isLoading: isEditLoading }] =
    useEditRoleMutation();

  const roleUpdateFormSubmit = async (body) => {
    if (!canEdit) return;
    try {
      const resp = await handleEditRoleApi({
        id: body.id,
        name: body.name,
      }).unwrap();
      handleApiSuccess(resp);
      handleEditModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Edit Role ******************* */

  /* **************** Delete Role ******************* */
  const { showSimpleConfirm } = useConfirm({
    title: "Delete Role?",
    text: "Are you sure you want to delete this role?",
    confirmButtonText: "Yes, delete role!",
    cancelButtonText: "Cancel",
  });

  const [handleDeleteRoleApi] = useDeleteRoleMutation();

  const onDeleteRoleHandler = async (id) => {
    if (!canDelete) return;
    const confirmed = await showSimpleConfirm();
    if (confirmed) {
      try {
        dispatch(setShowWebLoader(true));
        const resp = await handleDeleteRoleApi(id).unwrap();
        handleApiSuccess(resp);
      } catch (error) {
        handleApiErrors(error);
      } finally {
        dispatch(setShowWebLoader(false));
      }
    }
  };
  /* **************** End Delete Role ******************* */

  /* **************** Assign Permissions ******************* */
  const { data: permissionsData } = useGetAllPermissionsQuery();
  const permissionsList = permissionsData?.data ?? [];

  const [activeRole, setActiveRole] = useState(null);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState([]);

  const onOpenPermissionsHandler = (row) => {
    if (!canEdit) return; // assigning permissions is an edit-level action on the role
    setActiveRole(row);
    setSelectedPermissionIds(row.permissions?.map((p) => p.id) ?? []);
    handlePermModelShow();
  };

  const togglePermission = (permId) => {
    setSelectedPermissionIds((current) =>
      current.includes(permId)
        ? current.filter((id) => id !== permId)
        : [...current, permId]
    );
  };

  const [handleAssignPermissionsApi, { isLoading: isAssignLoading }] =
    useAssignRolePermissionsMutation();

  const onSavePermissionsHandler = async () => {
    if (!canEdit) return;
    try {
      const resp = await handleAssignPermissionsApi({
        id: activeRole.id,
        permission_ids: selectedPermissionIds,
      }).unwrap();
      handleApiSuccess(resp);
      handlePermModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Assign Permissions ******************* */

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
              <h4 className="card-title mb-3">Role List</h4>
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
                        Create New Role
                      </button>
                    </li>
                  )}
                </ol>
              </nav>
            </div>
          </div>
          <div className="card-body p-4">
            {/* start filter design with offcanvas */}
            <div
              className="offcanvas offcanvas-end"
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
                                placeholder="Search by role name..."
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
                  );
                }}
              </Formik>
            </div>
            {/* end filter design with offcanvas */}

            <Table
              headCells={[
                { key: "name", label: "Role Name", align: "left" },
                {
                  key: "permissions_count",
                  label: "Permissions",
                  align: "left",
                },
                { key: "created_at", label: "Created At", align: "left" },
              ]}
              data={rolesList}
              onDeleteHandler={canDelete ? onDeleteRoleHandler : undefined}
              onEditHandler={canEdit ? onEditRoleDetailsHandler : undefined}
              customActions={
                canEdit
                  ? [
                      {
                        label: "Permissions",
                        icon: "ti ti-shield-lock",
                        handler: onOpenPermissionsHandler,
                        display: () => true,
                      },
                    ]
                  : []
              }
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

      {/* Create Role Modal */}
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
            <Modal.Title>Create New Role</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={initialValues}
              validationSchema={validation}
              onSubmit={handleSubmitFunction}
            >
              {({ handleSubmit }) => (
                <Form
                  name="role-create"
                  className="needs-validation"
                  autoComplete="off"
                >
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="name" className="form-label">
                            Role Name:
                          </label>
                          <FormikField
                            type="text"
                            name="name"
                            id="name"
                            placeholder="Role Name *"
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
                      Create Role
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Create Role Modal */}

      {/* Edit Role Modal */}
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
            <Modal.Title>Update Role</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={editValues}
              enableReinitialize
              validationSchema={validation}
              onSubmit={roleUpdateFormSubmit}
            >
              {({ handleSubmit }) => (
                <Form
                  name="role-update"
                  className="needs-validation"
                  autoComplete="off"
                >
                  <FormikField
                    type="hidden"
                    name="id"
                    id="id"
                    autoComplete="off"
                    className="form-control"
                  />
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="name" className="form-label">
                            Role Name:
                          </label>
                          <FormikField
                            type="text"
                            name="name"
                            id="name"
                            placeholder="Role Name *"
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
                      onClick={handleEditModelClose}
                    >
                      Close
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={handleSubmit}
                      disabled={isEditLoading}
                    >
                      Update Role
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Edit Role Modal */}

      {/* Permissions Assignment Modal */}
      {canEdit && (
        <Modal
          show={showPermModel}
          onHide={handlePermModelClose}
          backdrop="static"
          keyboard={false}
          aria-labelledby="staticBackdropLabel"
          aria-hidden="true"
        >
          <Modal.Header closeButton>
            <Modal.Title>Permissions — {activeRole?.name}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="row">
              {permissionsList.map((perm) => (
                <div className="col-6 mb-2" key={perm.id}>
                  <div className="form-check">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id={`perm-${perm.id}`}
                      checked={selectedPermissionIds.includes(perm.id)}
                      onChange={() => togglePermission(perm.id)}
                    />
                    <label
                      className="form-check-label"
                      htmlFor={`perm-${perm.id}`}
                    >
                      {perm.name}
                    </label>
                  </div>
                </div>
              ))}
              {!permissionsList.length && (
                <p className="text-muted mb-0">No permissions found.</p>
              )}
            </div>
          </Modal.Body>
          <div className="modal-footer">
            <button
              type="button"
              className="btn bg-danger-subtle text-danger waves-effect text-start"
              onClick={handlePermModelClose}
            >
              Close
            </button>
            <button
              className="btn btn-primary"
              onClick={onSavePermissionsHandler}
              disabled={isAssignLoading}
            >
              Save Permissions
            </button>
          </div>
        </Modal>
      )}
      {/* End Permissions Assignment Modal */}
    </>
  );
}