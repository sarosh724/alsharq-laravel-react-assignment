import { useEffect, useMemo, useState } from "react";
import Breadcrumb from "../../components/breadcrumb";
import { Table } from "../../components/datatable";
import { PaginationComponent } from "../../components/pagination";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import {
  useGetPagesQuery,
  useCreatePageMutation,
  useEditPageMutation,
  useDeletePageMutation,
  useRestorePageMutation,
} from "../../feature/api/pagesDataApiSlice";
import { useGetMenusQuery } from "../../feature/api/menusDataApiSlice";
import { Formik } from "formik";
import { Form } from "react-router-dom";
import FormikField from "../../components/formikField";
import { useDispatch } from "react-redux";
import { setShowWebLoader } from "../../feature/slice/commonSlice";
import * as yup from "yup";
import Modal from "react-bootstrap/Modal";
import useConfirm from "../../hooks/useConfirm";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import Fancybox from "../../components/custom/use_fancy_box";
import useHasPermission from "../../hooks/useHasPermission";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
];

const validation = yup.object().shape({
  title: yup.string().required().label("Title"),
  status: yup.string().required().label("Status"),
  menu_id: yup.string().nullable(),
  publish_date: yup.string().nullable(),
});

function flattenMenuOptions(nodes, depth = 0) {
  return nodes.flatMap((node) => [
    { value: node.id, label: `${"— ".repeat(depth)}${node.name}` },
    ...flattenMenuOptions(node.children ?? [], depth + 1),
  ]);
}

export default function Page() {
  const dispatch = useDispatch();
  const activePage = "Pages";
  const linkHref = "/dashboard";

  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("pages.create");
  const canEdit = hasPermission("pages.edit");
  const canDelete = hasPermission("pages.delete");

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

  /* **************** Menus for dropdown ******************* */
  const { data: menusData } = useGetMenusQuery();
  const menuOptions = useMemo(
    () => flattenMenuOptions(menusData?.data ?? []),
    [menusData]
  );
  /* **************** End Menus ******************* */

  /* **************** List Pages ******************* */
  const [currentPage, setCurrentPage] = useState(1);
  const [filterKeywords, setFilterKeywords] = useState("");
  const [filterMenuId, setFilterMenuId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showTrashed, setShowTrashed] = useState(false);

  const { data: pagesData, isLoading } = useGetPagesQuery({
    page: currentPage,
    search: filterKeywords || undefined,
    menu_id: filterMenuId || undefined,
    status: filterStatus || undefined,
    include_trashed: canDelete && showTrashed ? true : undefined,
  });

  const pagesList = useMemo(() => {
    if (!pagesData?.data?.length) {
      if (currentPage > 1) setCurrentPage((current) => current - 1);
      return [];
    }
    return pagesData.data.map((page) => ({
      ...page,
      menu_name: page.menu?.name ?? "-",
      status_name: page.deleted_at
        ? "Trashed"
        : page.status === "published"
        ? "Published"
        : "Draft",
      status_colour: page.deleted_at
        ? "#FF0000"
        : page.status === "published"
        ? "#008000"
        : "#eca451",
    }));
  }, [currentPage, pagesData]);

  const pageMeta = useMemo(
    () => ({
      totalCount: pagesData?.meta?.total,
      pageSize: pagesData?.meta?.per_page,
    }),
    [pagesData]
  );
  /* **************** End List Pages ******************* */

  /* ****************  Filters ****************** */
  const handleKeywordsFilter = (event) => {
    setFilterKeywords(event.target.value);
    setCurrentPage(1);
  };

  const handleMenuFilter = (event) => {
    setFilterMenuId(event.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (event) => {
    setFilterStatus(event.target.value);
    setCurrentPage(1);
  };

  function resetFilters() {
    setFilterKeywords("");
    setFilterMenuId("");
    setFilterStatus("");
    setCurrentPage(1);
  }

  const fetchData = async (page) => {
    setCurrentPage(page);
  };
  /* **************** End Filters ***************** */

  /* **************** Create Page ******************* */
  const [createBody, setCreateBody] = useState("");
  const [createCoverImage, setCreateCoverImage] = useState(null);
  const [createCoverPreview, setCreateCoverPreview] = useState(null);

  const [handleCreatePageApi, { isLoading: isCreateLoading }] =
    useCreatePageMutation();

  const handleSubmitFunction = async (values, { resetForm }) => {
    if (!canCreate) return;
    try {
      const payload = {
        title: values.title,
        body: createBody,
        status: values.status,
        menu_id: values.menu_id || undefined,
        publish_date: values.publish_date || '',
        cover_image: createCoverImage || undefined,
      };

      const resp = await handleCreatePageApi(payload).unwrap();
      handleApiSuccess(resp);
      resetForm();
      setCreateBody("");
      setCreateCoverImage(null);
      setCreateCoverPreview(null);
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };

  const onCreateCoverImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setCreateCoverImage(file);
    setCreateCoverPreview(URL.createObjectURL(file));
  };
  /* **************** End Create Page ******************* */

  /* **************** Edit Page ******************* */
  const [editValues, setEditValues] = useState({
    id: "",
    title: "",
    status: "",
    menu_id: "",
    publish_date: "",
  });
  const [editBody, setEditBody] = useState("");
  const [editCoverImage, setEditCoverImage] = useState(null);
  const [editCoverPreview, setEditCoverPreview] = useState(null);

const onEditPageHandler = (row) => {
  if (!canEdit) return;

  const toDateTimeLocal = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return ""; 

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  setEditValues({
    id: row.id,
    title: row.title,
    status: row.status,
    menu_id: row.menu?.id || "",
    publish_date: toDateTimeLocal(row.publish_date),
  });

  setEditBody(row.body || "");
  setEditCoverImage(null);
  setEditCoverPreview(row.cover_image || null);
  handleEditModelShow();
};

  const [handleEditPageApi, { isLoading: isEditLoading }] =
    useEditPageMutation();

  const pageUpdateFormSubmit = async (values) => {
    if (!canEdit) return;
    try {
      const payload = {
        id: values.id,
        title: values.title,
        body: editBody,
        status: values.status,
        menu_id: values.menu_id || undefined,
        publish_date: values.publish_date || undefined,
      };
      if (editCoverImage) payload.cover_image = editCoverImage;

      const resp = await handleEditPageApi(payload).unwrap();
      handleApiSuccess(resp);
      handleEditModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };

  const onEditCoverImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setEditCoverImage(file);
    setEditCoverPreview(URL.createObjectURL(file));
  };
  /* **************** End Edit Page ******************* */

  /* **************** Delete / Restore Page ******************* */
  const { showSimpleConfirm } = useConfirm({
    title: "Delete Page?",
    text: "This page will be moved to trash. An Admin can restore it later.",
    confirmButtonText: "Yes, delete page!",
    cancelButtonText: "Cancel",
  });

  const [handleDeletePageApi] = useDeletePageMutation();

  const onDeletePageHandler = async (id) => {
    if (!canDelete) return;
    const confirmed = await showSimpleConfirm();
    if (confirmed) {
      try {
        dispatch(setShowWebLoader(true));
        const resp = await handleDeletePageApi(id).unwrap();
        handleApiSuccess(resp);
      } catch (error) {
        handleApiErrors(error);
      } finally {
        dispatch(setShowWebLoader(false));
      }
    }
  };

  const [handleRestorePageApi] = useRestorePageMutation();

  const onRestorePageHandler = async (row) => {
    if (!canDelete) return;
    try {
      dispatch(setShowWebLoader(true));
      const resp = await handleRestorePageApi(row.id).unwrap();
      handleApiSuccess(resp);
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };
  /* **************** End Delete / Restore ******************* */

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
              <h4 className="card-title mb-3">Page List</h4>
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
                  {/* Trash is an Admin-only concern since only Admin can delete/restore */}
                  {canDelete && (
                    <li className="breadcrumb-item" aria-current="page">
                      <button
                        type="button"
                        className={`btn ${
                          showTrashed ? "btn-warning" : "bg-secondary-subtle text-secondary"
                        }`}
                        onClick={() => {
                          setShowTrashed((prev) => !prev);
                          setCurrentPage(1);
                        }}
                      >
                        <i className="ti ti-trash fs-4 me-2"></i>
                        {showTrashed ? "Hide Trashed" : "Show Trashed"}
                      </button>
                    </li>
                  )}
                  {canCreate && (
                    <li className="breadcrumb-item" aria-current="page">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleAddModelShow}
                      >
                        Create New Page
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
              <Formik
                initialValues={{
                  search_by_keyword: filterKeywords || "",
                  menu_id: filterMenuId || "",
                  status: filterStatus || "",
                }}
              >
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
                              placeholder="Search by title..."
                              value={filterKeywords}
                            />
                            <i className="ti ti-search position-absolute top-50 start-0 translate-middle-y fs-6 text-dark ms-3"></i>
                          </div>
                        </div>

                        <div className="mt-2 col-12">
                          <label htmlFor="menu_id" className="form-label">
                            Menu
                          </label>
                          <FormikField
                            name="menu_id"
                            type="select"
                            placeholder="All Menus"
                            onChange={handleMenuFilter}
                            options={menuOptions}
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
                            options={STATUS_OPTIONS}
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
                )}
              </Formik>
            </div>
            {/* end filter offcanvas */}

            <Table
              headCells={[
                { key: "title", label: "Title", align: "left" },
                { key: "menu_name", label: "Menu", align: "left" },
                {
                  key: "status_name",
                  key_id: "status",
                  label: "Status",
                  align: "left",
                  color: "status_colour",
                },
                { key: "publish_date", label: "Publish Date", align: "left" },
                { key: "created_at", label: "Created At", align: "left" },
              ]}
              data={pagesList}
              onDeleteHandler={canDelete ? onDeletePageHandler : undefined}
              onEditHandler={canEdit ? onEditPageHandler : undefined}
              customActions={
                canDelete
                  ? [
                      {
                        label: "Restore",
                        icon: "ti ti-recycle",
                        handler: onRestorePageHandler,
                        display: (row) => !!row.deleted_at,
                      },
                    ]
                  : []
              }
            />

            <PaginationComponent
              totalCount={pageMeta?.totalCount}
              pageSize={pageMeta?.pageSize}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              onPageChange={fetchData}
            />
          </div>
        </div>
      </div>

      {/* Create Page Modal */}
      {canCreate && (
        <Modal
          show={showAddModel}
          onHide={handleAddModelClose}
          backdrop="static"
          keyboard={false}
          size="lg"
          aria-labelledby="staticBackdropLabel"
          aria-hidden="true"
        >
          <Modal.Header closeButton>
            <Modal.Title>Create New Page</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={{ title: "", status: "draft", menu_id: "", publish_date: "" }}
              validationSchema={validation}
              onSubmit={handleSubmitFunction}
            >
              {({ handleSubmit }) => (
                <Form name="page-create" className="needs-validation" autoComplete="off">
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-lg-8">
                        <div className="mb-3">
                          <label htmlFor="title" className="form-label">
                            Title:
                          </label>
                          <FormikField
                            type="text"
                            name="title"
                            id="title"
                            placeholder="Page Title *"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-4">
                        <div className="mb-3">
                          <label htmlFor="status" className="form-label">
                            Status:
                          </label>
                          <FormikField
                            name="status"
                            id="status"
                            className=""
                            type="select"
                            options={STATUS_OPTIONS}
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="mb-3">
                          <label htmlFor="menu_id" className="form-label">
                            Menu (optional)
                          </label>
                          <FormikField
                            name="menu_id"
                            id="menu_id"
                            className=""
                            type="select"
                            placeholder="None"
                            options={menuOptions}
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="mb-3">
                          <label htmlFor="publish_date" className="form-label">
                            Publish Date (optional)
                          </label>
                          <FormikField
                            type="datetime-local"
                            name="publish_date"
                            id="publish_date"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="cover_image" className="form-label">
                            Cover Image
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            className="form-control"
                            id="cover_image"
                            onChange={onCreateCoverImageChange}
                          />
                          {createCoverPreview && (
                            <div className="mt-2">
                              <Fancybox options={{ infinite: false }}>
                                <img
                                  src={createCoverPreview}
                                  alt="Cover preview"
                                  className="rounded"
                                  style={{ maxHeight: "160px", cursor: "pointer" }}
                                  data-bs-toggle="tooltip"
                                  data-bs-custom-class="custom-tooltip"
                                  data-bs-placement="right"
                                  data-bs-title="Click To Open In Image Viewer"
                                  data-fancybox="create-cover-preview"
                                />
                              </Fancybox>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label className="form-label">Body</label>
                          <CKEditor
                            editor={ClassicEditor}
                            data={createBody}
                            onChange={(event, editor) => setCreateBody(editor.getData())}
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
                      Create Page
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Create Page Modal */}

      {/* Edit Page Modal */}
      {canEdit && (
        <Modal
          show={showEditModel}
          onHide={handleEditModelClose}
          backdrop="static"
          keyboard={false}
          size="lg"
          aria-labelledby="staticBackdropLabel"
          aria-hidden="true"
        >
          <Modal.Header closeButton>
            <Modal.Title>Update Page</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={editValues}
              enableReinitialize
              validationSchema={validation}
              onSubmit={pageUpdateFormSubmit}
            >
              {({ handleSubmit }) => (
                <Form name="page-update" className="needs-validation" autoComplete="off">
                  <FormikField type="hidden" name="id" id="id" className="form-control" />
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-lg-8">
                        <div className="mb-3">
                          <label htmlFor="title" className="form-label">
                            Title:
                          </label>
                          <FormikField
                            type="text"
                            name="title"
                            id="title"
                            placeholder="Page Title *"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-4">
                        <div className="mb-3">
                          <label htmlFor="status" className="form-label">
                            Status:
                          </label>
                          <FormikField
                            name="status"
                            id="status"
                            className=""
                            type="select"
                            options={STATUS_OPTIONS}
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="mb-3">
                          <label htmlFor="menu_id" className="form-label">
                            Menu (optional)
                          </label>
                          <FormikField
                            name="menu_id"
                            id="menu_id"
                            className=""
                            type="select"
                            placeholder="None"
                            options={menuOptions}
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="mb-3">
                          <label htmlFor="publish_date" className="form-label">
                            Publish Date (optional)
                          </label>
                          <FormikField
                            type="datetime-local"
                            name="publish_date"
                            id="publish_date"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="cover_image" className="form-label">
                            Cover Image
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            className="form-control"
                            id="cover_image"
                            onChange={onEditCoverImageChange}
                          />
                          {editCoverPreview && (
                            <div className="mt-2">
                              <Fancybox options={{ infinite: false }}>
                                <img
                                  src={editCoverPreview}
                                  alt="Cover preview"
                                  className="rounded"
                                  style={{ maxHeight: "160px", cursor: "pointer" }}
                                  data-bs-toggle="tooltip"
                                  data-bs-custom-class="custom-tooltip"
                                  data-bs-placement="right"
                                  data-bs-title="Click To Open In Image Viewer"
                                  data-fancybox="edit-cover-preview"
                                />
                              </Fancybox>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label className="form-label">Body</label>
                          <CKEditor
                            editor={ClassicEditor}
                            data={editBody}
                            onChange={(event, editor) => setEditBody(editor.getData())}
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
                      Update Page
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Edit Page Modal */}
    </>
  );
}