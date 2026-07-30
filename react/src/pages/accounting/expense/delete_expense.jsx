import { Form, Formik } from "formik";
import FormikField from "../../../components/formikField";
import { setShowWebLoader } from "../../../feature/slice/commonSlice";
import { handleApiErrors } from "../../../hooks/handleApiErrors";
import { handleApiSuccess } from "../../../hooks/handleApiSucess";
import useConfirm from "../../../hooks/useConfirm";
import { Modal } from "react-bootstrap";
import { useState } from "react";
import * as yup from "yup";
import { useDispatch } from "react-redux";
import { useDeletePaymentMutation } from "../../../feature/api/paymentDataApiSlice";

export default function DeleteExpenseModal({
  onClose,
  paymentData,
  refetchPayment,
}) {
  const dispatch = useDispatch();

  const expenseValidation = yup.object().shape({
    remark: yup.string().required().label("Remark"),
  });

  const [showexpenseModal, setShowexpenseModal] = useState(true);
  const handleexpenseModalClose = () => {
    setShowexpenseModal(false);
    onClose();
  };

  const getInitialValues = () => {
    const baseValues = {
      payment_id: paymentData?.id,
      remark: "",
    };

    return baseValues;
  };

  const [handleDeleteDataApi] = useDeletePaymentMutation();

  const { showSimpleConfirm: showexpenseConfirm } = useConfirm({
    title: "Delete Expense?",
    text: "Are you sure you want to delete Expense?",
    confirmButtonText: "Yes, delete Expense!",
    cancelButtonText: "Cancel",
  });

  const handleDeleteFormSubmitFunction = async (body) => {
    const confirmed = await showexpenseConfirm();
    if (confirmed) {
      try {
        dispatch(setShowWebLoader(true));
        const expenseBody = {
          remark: body.remark,
          payment_id: paymentData?.id,
        };
        const resp = await handleDeleteDataApi(expenseBody).unwrap();
        handleApiSuccess(resp);
        await refetchPayment();
        handleexpenseModalClose();
      } catch (error) {
        handleApiErrors(error);
      } finally {
        dispatch(setShowWebLoader(false));
      }
    }
  };

  return (
    <>
      <Modal
        show={showexpenseModal}
        onHide={() => {
          handleexpenseModalClose();
        }}
        backdrop="static"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete Expense</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Formik
            initialValues={getInitialValues()}
            validationSchema={expenseValidation}
            onSubmit={handleDeleteFormSubmitFunction}
          >
            {({ handleSubmit }) => (
              <Form
                name="role-create"
                className="needs-validation"
                autoComplete="off"
                encType="multipart/form-data"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit(); // Use Formik's handleSubmit instead
                }}
              >
                <div className="modal-body">
                  <div className="row">
                    <div className="col-lg-12">
                      <>
                        <div className="mb-3">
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
                      </>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn bg-danger-subtle text-danger waves-effect text-start "
                    data-bs-dismiss="modal"
                    onClick={() => {
                      handleexpenseModalClose();
                    }}
                  >
                    Close
                  </button>
                  <button className="btn btn-primary" type="submit">
                    <i className="ti ti-trash me-1"></i>
                    Delete Expense
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </Modal.Body>
      </Modal>
    </>
  );
}
