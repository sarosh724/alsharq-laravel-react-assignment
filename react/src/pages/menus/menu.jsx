import { useEffect, useMemo, useState } from "react";
import Breadcrumb from "../../components/breadcrumb";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import {
  useGetMenusQuery,
  useCreateMenuMutation,
  useEditMenuMutation,
  useDeleteMenuMutation,
  useReorderMenusMutation,
} from "../../feature/api/menusDataApiSlice";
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
  parent_id: "",
};

const validation = yup.object().shape({
  name: yup.string().required().label("Menu name"),
});

function flattenTree(nodes, parentId = null) {
  return nodes.flatMap((node, index) => [
    { id: node.id, parent_id: parentId, order: index },
    ...flattenTree(node.children ?? [], node.id),
  ]);
}

export default function Menu() {
  const dispatch = useDispatch();
  const activePage = "Menus";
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

  /* **************** List Menus (nested tree) ******************* */
  const { data: menusData, isLoading } = useGetMenusQuery();
  const [localTree, setLocalTree] = useState([]);

  useEffect(() => {
    if (menusData?.data) setLocalTree(menusData.data);
  }, [menusData]);

  const flatMenuOptions = useMemo(() => {
    const flat = [];
    const walk = (nodes, depth = 0) => {
      nodes.forEach((node) => {
        flat.push({
          value: node.id,
          label: `${"— ".repeat(depth)}${node.name}`,
        });
        walk(node.children ?? [], depth + 1);
      });
    };
    walk(menusData?.data ?? []);
    return flat;
  }, [menusData]);
  /* **************** End List Menus ******************* */

  /* **************** Create Menu ******************* */
  const [handleCreateMenuApi, { isLoading: isCreateLoading }] =
    useCreateMenuMutation();

  const handleSubmitFunction = async (body, { resetForm }) => {
    try {
      const payload = { ...body };
      if (!payload.parent_id) delete payload.parent_id;

      const resp = await handleCreateMenuApi(payload).unwrap();
      handleApiSuccess(resp);
      resetForm();
      handleAddModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Create Menu ******************* */

  /* **************** Edit Menu ******************* */
  const [editValues, setEditValues] = useState({
    id: "",
    name: "",
    parent_id: "",
  });

  const onEditMenuHandler = (node) => {
    if (!canEdit) return;
    setEditValues({
      id: node.id,
      name: node.name,
      parent_id: node.parent_id || "",
    });
    handleEditModelShow();
  };

  const [handleEditMenuApi, { isLoading: isEditLoading }] =
    useEditMenuMutation();

  const menuUpdateFormSubmit = async (body) => {
    try {
      const payload = { name: body.name };
      if (body.parent_id) payload.parent_id = body.parent_id;

      const resp = await handleEditMenuApi({
        id: body.id,
        ...payload,
      }).unwrap();
      handleApiSuccess(resp);
      handleEditModelClose();
    } catch (error) {
      handleApiErrors(error);
    }
  };
  /* **************** End Edit Menu ******************* */

  /* **************** Delete Menu ******************* */
  const { showSimpleConfirm } = useConfirm({
    title: "Delete Menu?",
    text: "Deleting this menu will also remove its sub-menus. Pages under it will be unlinked, not deleted.",
    confirmButtonText: "Yes, delete menu!",
    cancelButtonText: "Cancel",
  });

  const [handleDeleteMenuApi] = useDeleteMenuMutation();

  const onDeleteMenuHandler = async (id) => {
    if (!canDelete) return;
    const confirmed = await showSimpleConfirm();
    if (confirmed) {
      try {
        dispatch(setShowWebLoader(true));
        const resp = await handleDeleteMenuApi(id).unwrap();
        handleApiSuccess(resp);
      } catch (error) {
        handleApiErrors(error);
      } finally {
        dispatch(setShowWebLoader(false));
      }
    }
  };
  /* **************** End Delete Menu ******************* */

  /* **************** Reorder (up/down + indent/outdent) ******************* */
  const [handleReorderMenusApi, { isLoading: isReorderLoading }] =
    useReorderMenusMutation();

  const persistReorder = async (tree) => {
    try {
      dispatch(setShowWebLoader(true));
      const items = flattenTree(tree);
      const resp = await handleReorderMenusApi(items).unwrap();
      handleApiSuccess(resp);
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

  const moveSibling = (tree, nodeId, direction) => {
    const clone = structuredClone(tree);

    const findSiblings = (nodes) => {
      const index = nodes.findIndex((n) => n.id === nodeId);
      if (index !== -1) return { siblings: nodes, index };
      for (const node of nodes) {
        const found = findSiblings(node.children ?? []);
        if (found) return found;
      }
      return null;
    };

    const result = findSiblings(clone);
    if (!result) return clone;

    const { siblings, index } = result;
    const swapWith = direction === "up" ? index - 1 : index + 1;
    if (swapWith < 0 || swapWith >= siblings.length) return clone;

    [siblings[index], siblings[swapWith]] = [siblings[swapWith], siblings[index]];
    return clone;
  };

  const onMoveUp = (nodeId) => {
    if (!canEdit) return;
    const updated = moveSibling(localTree, nodeId, "up");
    setLocalTree(updated);
    persistReorder(updated);
  };

  const onMoveDown = (nodeId) => {
    if (!canEdit) return;
    const updated = moveSibling(localTree, nodeId, "down");
    setLocalTree(updated);
    persistReorder(updated);
  };

  const onOutdent = (nodeId) => {
    if (!canEdit) return;
    const clone = structuredClone(localTree);

    const findWithParentChain = (nodes, parentChain = []) => {
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].id === nodeId) {
          return { nodes, index: i, parentChain };
        }
        const found = findWithParentChain(nodes[i].children ?? [], [
          ...parentChain,
          nodes[i],
        ]);
        if (found) return found;
      }
      return null;
    };

    const result = findWithParentChain(clone);
    if (!result || result.parentChain.length === 0) return;

    const { nodes, index } = result;
    const [node] = nodes.splice(index, 1);
    const parent = result.parentChain[result.parentChain.length - 1];
    const grandParentSiblings =
      result.parentChain.length > 1
        ? result.parentChain[result.parentChain.length - 2].children
        : clone;

    const parentIndex = grandParentSiblings.findIndex((n) => n.id === parent.id);
    node.parent_id = result.parentChain.length > 1
      ? result.parentChain[result.parentChain.length - 2].id
      : null;

    grandParentSiblings.splice(parentIndex + 1, 0, node);

    setLocalTree(clone);
    persistReorder(clone);
  };
  /* **************** End Reorder ******************* */

  /* **************** Web Loader  ******************* */
  useEffect(() => {
    dispatch(setShowWebLoader(isLoading));
  }, [isLoading, dispatch]);
  /* **************** End Web Loader  ******************* */

  const renderTree = (nodes, depth = 0) => {
    return nodes.map((node, index) => (
      <div key={node.id}>
        <div
          className="d-flex align-items-center justify-content-between border-bottom py-2"
          style={{ paddingLeft: `${depth * 28}px` }}
        >
          <div className="d-flex align-items-center">
            <i className="ti ti-grip-vertical text-muted me-2"></i>
            <span className="fw-medium">{node.name}</span>
            <span className="badge bg-light text-dark ms-2">{node.slug}</span>
          </div>
          <div className="d-flex gap-1">
            {canEdit && (
              <>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  title="Move up"
                  onClick={() => onMoveUp(node.id)}
                  disabled={index === 0 || isReorderLoading}
                >
                  <i className="ti ti-arrow-up"></i>
                </button>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  title="Move down"
                  onClick={() => onMoveDown(node.id)}
                  disabled={index === nodes.length - 1 || isReorderLoading}
                >
                  <i className="ti ti-arrow-down"></i>
                </button>
                {depth > 0 && (
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    title="Outdent (move up a level)"
                    onClick={() => onOutdent(node.id)}
                    disabled={isReorderLoading}
                  >
                    <i className="ti ti-indent-decrease"></i>
                  </button>
                )}
                <button
                  className="btn btn-sm bg-primary-subtle text-primary"
                  onClick={() => onEditMenuHandler(node)}
                >
                  Edit
                </button>
              </>
            )}
            {canDelete && (
              <button
                className="btn btn-sm bg-danger-subtle text-danger"
                onClick={() => onDeleteMenuHandler(node.id)}
              >
                Delete
              </button>
            )}
          </div>
        </div>
        {node.children?.length > 0 && renderTree(node.children, depth + 1)}
      </div>
    ));
  };

  return (
    <>
      <div className="container-fluid mw-100">
        <Breadcrumb activePage={activePage} linkHref={linkHref} />
        <div className="card w-100 position-relative overflow-hidden">
          <div className="px-4 py-3 border-bottom">
            <div className="d-sm-flex align-items-center justify-space-between">
              <h4 className="card-title mb-3">Menu Management</h4>
              <nav aria-label="breadcrumb" className="ms-auto">
                <ol className="breadcrumb d-flex justify-content-end align-items-center">
                  {canCreate && (
                    <li className="breadcrumb-item" aria-current="page">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleAddModelShow}
                      >
                        Create New Menu
                      </button>
                    </li>
                  )}
                </ol>
              </nav>
            </div>
          </div>
          <div className="card-body p-4">
            {localTree.length > 0 ? (
              renderTree(localTree)
            ) : (
              <p className="text-muted mb-0">No menus created yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Create Menu Modal */}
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
            <Modal.Title>Create New Menu</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={initialValues}
              validationSchema={validation}
              onSubmit={handleSubmitFunction}
            >
              {({ handleSubmit }) => (
                <Form
                  name="menu-create"
                  className="needs-validation"
                  autoComplete="off"
                >
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="name" className="form-label">
                            Menu Name:
                          </label>
                          <FormikField
                            type="text"
                            name="name"
                            id="name"
                            placeholder="Menu Name *"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="parent_id" className="form-label">
                            Parent Menu (optional)
                          </label>
                          <FormikField
                            name="parent_id"
                            id="parent_id"
                            className="form-select"
                            type="select"
                            placeholder="None — top level"
                            options={flatMenuOptions}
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
                      Create Menu
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Create Menu Modal */}

      {/* Edit Menu Modal */}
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
            <Modal.Title>Update Menu</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={editValues}
              enableReinitialize
              validationSchema={validation}
              onSubmit={menuUpdateFormSubmit}
            >
              {({ handleSubmit }) => (
                <Form
                  name="menu-update"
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
                            Menu Name:
                          </label>
                          <FormikField
                            type="text"
                            name="name"
                            id="name"
                            placeholder="Menu Name *"
                            autoComplete="off"
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="mb-3">
                          <label htmlFor="parent_id" className="form-label">
                            Parent Menu (optional)
                          </label>
                          <FormikField
                            name="parent_id"
                            id="parent_id"
                            className="form-select"
                            type="select"
                            placeholder="None — top level"
                            options={flatMenuOptions.filter(
                              (opt) => opt.value !== editValues.id
                            )}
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
                      Update Menu
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </Modal.Body>
        </Modal>
      )}
      {/* End Edit Menu Modal */}
    </>
  );
}