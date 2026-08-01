import { useEffect, useMemo, useState } from "react";
import Breadcrumb from "../../components/breadcrumb";
import { Table } from "../../components/datatable";
import { PaginationComponent } from "../../components/pagination";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useEditUserMutation,
  useDeleteUserMutation,
} from "../../feature/api/userDataApiSlice";
import { useGetRolesQuery } from "../../feature/api/rolesDataApiSlice";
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
  email: "",
  password: "",
  role_id: "",
};

const createValidation = yup.object().shape({
  name: yup.string().required().label("Name"),
  email: yup.string().email().required().label("Email"),
  password: yup.string().min(8).required().label("Password"),
  role_id: yup.string().required().label("Role"),
});

const editValidation = yup.object().shape({
  name: yup.string().required().label("Name"),
  email: yup.string().email().required().label("Email"),
  password: yup.string().min(8).nullable().notRequired().label("Password"),
  role_id: yup.string().required().label("Role"),
});

export default function User() {
  const dispatch = useDispatch();
  const activePage = "Users";
  const linkHref = "/dashboard";

  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("users.create");
  const canEdit = hasPermission("users.edit");
  const canDelete = hasPermission("users.delete");

  /* **************** User Add Modal ******************* */
  const [showAddModel, setShowAddModel] = useState(false);
  const handleAddModelClose = () => setShowAddModel(false);
  const handleAddModelShow = () => setShowAddModel(true);
  /* **************** End User Add Modal ******************* */

  /* **************** User Edit Modal ******************* */
  const [showEditModel, setShowEditModel] = useState(false);
  const handleEditModelClose = () => setShowEditModel(false);
  const handleEditModelShow = () => setShowEditModel(true);
  /* **************** End User Edit Modal ******************* */

  /* **************** Start list all Roles (for dropdown) ******************* */
  const { data: rolesData } = useGetRolesQuery({ per_page: 100 });
  const roleOptions = useMemo(
    () =>
      (rolesData?.data ?? []).map((role) => ({
        value: role.id,
        label: role.name,
      })),
    [rolesData]
  );
  /* **************** End list all Roles ******************* */

  /* **************** Start list all Users ******************* */
  const [currentPage, setCurrentPage] = useState(1);
  const [filterKeywords, setFilterKeywords] = useState("");
  const [filterRoleId, setFilterRoleId] = useState("");

  const { data: usersData, isLoading } = useGetUsersQuery({
    page: currentPage,
    search: filterKeywords || undefined,
    role_id: filterRoleId || undefined,
  });

  const usersList = useMemo(() => {
    if (!usersData?.data?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return usersData.data.map((user) => ({
      ...user,
      role_name: user.role?.name ?? "-",
    }));
  }, [currentPage, usersData]);

  const pageData = useMemo(
    () => ({
      totalCount: usersData?.meta?.total,
      pageSize: usersData?.meta?.per_page,
    }),
    [usersData]
  );
  /* **************** End list all Users ******************* */

  /* ****************  Start Filter ****************** */
  const handleKeywordsFilter = (event) => {
    try {
      setFilterKeywords(event.target.value);
      setCurrentPage(1);
    } catch (error) {
      handleApiErrors(error);
    }
  };

  const handleRoleFilter = (event) => {
    try {
      setFilterRoleId(event.target.value);
      setCurrentPage(1);
    } catch (error) {
      handleApiErrors(error);
    }
  };

  function resetFilters() {
    setFilterKeywords("");
    setFilterRoleId("");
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
  /* **************** End Fetch data ******************* */

  /* **************** Create new User ******************* */
  const [handleCreateUserApi, { isLoading: isCreateLoading }] =
    useCreateUserMutation();

  const handleSubmitFunction = async (body, { resetForm }) => {
    if (!canCreate) return;
    try {
      const resp = await handleCreateUserApi(body).unwrap();
      handleApiSuccess(resp);
      resetForm();
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Create new User ******************* */

  /* **************** Edit User ******************* */
  const [editValues, setEditValues] = useState({
    id: "",
    name: "",
    email: "",
    password: "",
    role_id: "",
  });

  const handleOpenModal = (values) => {
    setEditValues(values);
    handleEditModelShow();
  };

  const onEditUserDetailsHandler = (d) => {
    if (!canEdit) return;
    handleOpenModal({
      id: d?.id || "",
      name: d?.name || "",
      email: d?.email || "",
      password: "",
      role_id: d?.role?.id || "",
    });
  };

  const [handleEditUserApi, { isLoading: isEditLoading }] =
    useEditUserMutation();

  const userUpdateFormSubmit = async (body) => {
    if (!canEdit) return;
    try {
      const payload = { ...body };
      if (!payload.password) delete payload.password;

      const resp = await handleEditUserApi(payload).unwrap();
      handleApiSuccess(resp);
      handleEditModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Edit User ******************* */

  /* **************** Delete User ******************* */
  const { showSimpleConfirm } = useConfirm({
    title: "Delete User?",
    text: "Are you sure you want to delete this user?",
    confirmButtonText: "Yes, delete user!",
    cancelButtonText: "Cancel",
  });

  const [handleDeleteUserApi] = useDeleteUserMutation();

  const onDeleteUserHandler = async (id) => {
    if (!canDelete) return;
    const confirmed = await showSimpleConfirm();
    if (confirmed) {
      try {
        dispatch(setShowWebLoader(true));
        const resp = await handleDeleteUserApi(id).unwrap();
        handleApiSuccess(resp);
      } catch (error) {
        handleApiErrors(error);
      } finally {
        dispatch(setShowWebLoader(false));
      }
    }
  };
  /* **************** End Delete User ******************* */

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
              <h4 className="card-title mb-3">User List</h4>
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
                        Create New User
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
                  role_id: filterRoleId || "",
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
                                placeholder="Search by name or email..."
                                value={filterKeywords}
                              />
                              <i className="ti ti-search position-absolute top-50 start-0 translate-middle-y fs-6 text-dark ms-3"></i>
                            </div>
                          </div>

                          <div className="mt-2 col-12">
                            <label htmlFor="role_id" className="form-label">
                              Role
                            </label>
                            <FormikField
                              name="role_id"
                              type="select"
                              placeholder="All Roles"
                              onChange={handleRoleFilter}
                              options={roleOptions}
                            />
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
                { key: "name", label: "Name", align: "left" },
                { key: "email", label: "Email", align: "left" },
                { key: "role_name", label: "Role", align: "left" },
                { key: "created_at", label: "Created At", align: "left" },
              ]}
              data={usersList}
              onDeleteHandler={canDelete ? onDeleteUserHandler : undefined}
              onEditHandler={canEdit ? onEditUserDetailsHandler : undefined}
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

      {/* Create User Modal */}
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
            <Modal.Title>Create New User</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={initialValues}
              validationSchema={createValidation}
              onSubmit={handleSubmitFunction}
            >
              {({ handleSubmit }) => (
                <Form
                  name="user-create"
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
                            placeholder="Full Name *"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="email" className="form-label">
                            Email:
                          </label>
                          <FormikField
                            type="email"
                            name="email"
                            id="email"
                            placeholder="Email *"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="password" className="form-label">
                            Password:
                          </label>
                          <FormikField
                            type="password"
                            name="password"
                            id="password"
                            placeholder="Password *"
                            autoComplete="new-password"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="role_id" className="form-label">
                            Role
                            <span className="un-validation">(*)</span>:
                          </label>
                          <FormikField
                            name="role_id"
                            id="role_id"
                            className=""
                            type="select"
                            options={roleOptions}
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
                      Create User
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Create User Modal */}

      {/* Edit User Modal */}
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
            <Modal.Title>Update User</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={editValues}
              enableReinitialize
              validationSchema={editValidation}
              onSubmit={userUpdateFormSubmit}
            >
              {({ handleSubmit }) => (
                <Form
                  name="user-update"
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
                            Name:
                          </label>
                          <FormikField
                            type="text"
                            name="name"
                            id="name"
                            placeholder="Full Name *"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="email" className="form-label">
                            Email:
                          </label>
                          <FormikField
                            type="email"
                            name="email"
                            id="email"
                            placeholder="Email *"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="password" className="form-label">
                            Password:
                          </label>
                          <FormikField
                            type="password"
                            name="password"
                            id="password"
                            placeholder="Leave blank to keep current password"
                            autoComplete="new-password"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="role_id" className="form-label">
                            Role
                            <span className="un-validation">(*)</span>:
                          </label>
                          <FormikField
                            name="role_id"
                            id="role_id"
                            className=""
                            type="select"
                            options={roleOptions}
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
                      Update User
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Edit User Modal */}
    </>
  );
}