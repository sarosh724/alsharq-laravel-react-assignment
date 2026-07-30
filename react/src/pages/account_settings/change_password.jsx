import { Form, Formik } from "formik";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import { setShowWebLoader } from "../../feature/slice/commonSlice";
import { useState } from "react";
import * as yup from "yup";
import { useChangePasswordMutation } from "../../feature/api/authApiSlice";
import { useDispatch, useSelector } from "react-redux";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import FormikField from "../../components/formikField";
export default function ChangePassword() {
  const dispatch = useDispatch();
  const user_type = useSelector((state) => state.authState.user_type);

  const validationChangePassword = yup.object().shape({
    current_password: yup.string().required().label("Current Password"),
    password: yup.string().min(8).required().label("New Password"),
    confirm_password: yup
      .string()
      .oneOf(
        [yup.ref("password"), null],
        "Confirm password must be equal to new password"
      )
      .required()
      .label("Confirm Password"),
  });

  const initialValuesChangePassword = {
    current_password: "",
    password: "",
    confirm_password: "",
  };

  const [changePasswordFormValues, setChangePasswordFormValues] = useState(
    initialValuesChangePassword
  );

  const [handleChangePasswordApi] = useChangePasswordMutation();
  const handleChangePasswordSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        user_type: user_type,
      };
      const resp = await handleChangePasswordApi(updatedBody).unwrap();
      setChangePasswordFormValues(initialValuesChangePassword);
      handleApiSuccess(resp);
    } catch (error) {
      handleApiErrors(error);
      setChangePasswordFormValues(body);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

  return (
    <div className="col-lg-6 d-flex align-items-stretch">
      <div className="card w-100 border position-relative overflow-hidden">
        <div className="card-body p-4">
          <h4 className="card-title">Change Password</h4>
          <p className="card-subtitle mb-4">
            To change your password please confirm here
          </p>
          <Formik
            initialValues={changePasswordFormValues}
            validationSchema={validationChangePassword}
            onSubmit={handleChangePasswordSubmit}
            reinitialize={true}
          >
            <Form
              name="change-password"
              className="needs-validation"
              autoComplete="off"
            >
              <div className="mb-3">
                <a
                  data-bs-toggle="tooltip"
                  data-bs-custom-class="custom-tooltip"
                  data-bs-placement="right"
                  data-bs-title="To change your password, enter your current password"
                >
                  <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                </a>
                <label htmlFor="current_password" className="form-label">
                  Current Password <span className="un-validation">*</span>
                </label>
                <FormikField
                  type="password"
                  name="current_password"
                  id="current_password"
                  placeholder="Current Password *"
                  autoComplete="off"
                  className="form-control"
                />
              </div>
              <div className="mb-3">
                <a
                  data-bs-toggle="tooltip"
                  data-bs-custom-class="custom-tooltip"
                  data-bs-placement="right"
                  data-bs-title="Enter your new password"
                >
                  <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                </a>
                <label htmlFor="password" className="form-label">
                  New Password <span className="un-validation">*</span>
                </label>
                <FormikField
                  type="password"
                  name="password"
                  id="password"
                  placeholder="New Password *"
                  autoComplete="off"
                  className="form-control"
                />
              </div>
              <div>
                <a
                  data-bs-toggle="tooltip"
                  data-bs-custom-class="custom-tooltip"
                  data-bs-placement="right"
                  data-bs-title="Enter your new password again to confirm"
                >
                  <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                </a>
                <label htmlFor="confirm_password" className="form-label">
                  Confirm Password <span className="un-validation">*</span>
                </label>
                <FormikField
                  type="password"
                  name="confirm_password"
                  id="confirm_password"
                  placeholder="Confirm Password *"
                  autoComplete="off"
                  className="form-control"
                />
              </div>
              <div>
                <br />
                <button className="btn btn-primary" type="submit">
                  <i className="ti ti-edit me-1"></i>
                  Update Password
                </button>
              </div>
            </Form>
          </Formik>
        </div>
      </div>
    </div>
  );
}
