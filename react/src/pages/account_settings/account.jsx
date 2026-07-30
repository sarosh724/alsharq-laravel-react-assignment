import { useEffect, useState } from "react";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "../../feature/api/authApiSlice";
import { handleApiErrors } from "../../hooks/handleApiErrors";
import { Formik, Form } from "formik";
import * as yup from "yup";
import FormikField from "../../components/formikField";
import Breadcrumb from "../../components/breadcrumb";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import { useDispatch, useSelector } from "react-redux";
import { useUpdateUserProfileImageMutation } from "../../feature/api/userProfileDataApiSlice";
import { setUser, setUserProfileImage } from "../../feature/slice/authSlice";
import UseBootstrapTooltips from "../../components/custom/use_bootstrap_tooltips";
import { getCountriesListForPhone } from "../../utils/countryUtils";
import Fancybox from "../../components/custom/use_fancy_box";
import { setShowWebLoader } from "../../feature/slice/commonSlice";
import ChangePassword from "./change_password";

export default function Account() {
  const user_type = useSelector((state) => state.authState.user_type);
  const activePage = "Account Settings";
  const linkHref = "/dashboard";
  const { data, isError, error } = useGetProfileQuery();

  const isMobile = useSelector((state) => state.appConfig.isMobile);
  const userProfileImage = useSelector(
    (state) => state.authState.user_profile_image
  );
  const dispatch = useDispatch();

  // Initialize with empty values, to be updated when data is available
  const initialValues = {
    name: "",
    qid: "",
    phone_code: "",
    phone: "",
    email: "",
    address: "",
  };

  const [profileFormValues, setProfileFormValues] = useState(initialValues);

  // Update profileFormValues when data is available
  useEffect(() => {
    if (data?.data) {
      setProfileFormValues({
        name: data?.data.name || "",
        qid: data?.data.qid || "",
        phone_code: data?.data.phone_code || "",
        phone: data?.data.phone || "",
        email: data?.data.email || "",
        address: data?.data.address || "",
      });
    }
  }, [data?.data]);

  const validation = yup.object().shape({
    name: yup.string().required().label("Full Name"),
    qid: yup.string().required().label("National ID Number"),
    phone_code: yup.string().required().label("Phone Code"),
    phone: yup
      .string()
      .matches(/^\d{8}$/, "Phone number must be exactly 8 digits")
      .required()
      .label("Phone Number"),
    email: yup.string().email().required().label("Email Address"),
    address: yup.string().required().label("Address"),
  });

  const profileImageValidation = yup.object().shape({
    profile_image: yup
      .mixed()
      .required()
      .label("Profile Image")
      .test(
        "format",
        "Profile Image must be a JPG or PNG file",
        (value) => value && value.type.includes("image/")
      ),
  });

  const countries = useSelector((state) => state.commonState.countries);
  const countriesList = getCountriesListForPhone(countries);

  useEffect(() => {
    if (!isError) return;
    handleApiErrors(error);
  }, [isError, error]);

  const [handleUpdateProfileApi] = useUpdateProfileMutation();
  const handleSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        user_type: user_type,
      };
      const resp = await handleUpdateProfileApi(updatedBody).unwrap();
      handleApiSuccess(resp);
      dispatch(setUser(resp.data));
    } catch (error) {
      handleApiErrors(error);
      setProfileFormValues(body);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

  const [handleProfileImageSubmitApi] = useUpdateUserProfileImageMutation();
  const handleProfileImageSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const formData = new FormData();

      for (const [key, value] of Object.entries(body)) {
        if (key === "profile_image" && value) {
          formData.append(key, value);
        }
      }
      const resp = await handleProfileImageSubmitApi(formData).unwrap();
      handleApiSuccess(resp);

      dispatch(setUserProfileImage(resp.data));
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

  return (
    <>
      <div className="container-fluid ">
        <Breadcrumb activePage={activePage} linkHref={linkHref} />
        <div className="card">
          <div className="card-body">
            <div className="row">
              <div className="col-lg-6 d-flex align-items-stretch">
                <div className="card w-100 border position-relative overflow-hidden">
                  <div className="card-body p-4">
                    <h4 className="card-title">Change Profile</h4>
                    <p className="card-subtitle mb-4">
                      Change your profile picture from here
                    </p>
                    <div className="text-center">
                      <Fancybox options={{ infinite: false }}>
                        <img
                          style={{ cursor: "pointer" }}
                          data-bs-toggle="tooltip"
                          data-bs-custom-class="custom-tooltip"
                          data-bs-placement="right"
                          data-bs-title="Click To Open In Image Viewer"
                          src={userProfileImage}
                          alt="matdash-img"
                          className="img-fluid"
                          width="120"
                          height="120"
                          data-fancybox="gallery"
                        />
                      </Fancybox>
                      <div className="d-flex align-items-center justify-content-center my-4 gap-6">
                        <Formik
                          initialValues={{ profile_image: null }}
                          onSubmit={handleProfileImageSubmit}
                          validationSchema={profileImageValidation}
                        >
                          <Form
                            name="profile-image-update"
                            autoComplete="off"
                            encType="multipart/form-data"
                          >
                            <FormikField
                              type="file"
                              name="profile_image"
                              id="profile_image"
                              autoComplete="off"
                              className="form-control"
                            />

                            <button
                              className="btn btn-primary mt-2"
                              type="submit"
                            >
                              <i className="ti ti-upload me-1"></i>
                              Upload
                            </button>
                          </Form>
                        </Formik>
                      </div>
                      {/* <p className="mb-0">Allowed JPG, or PNG.</p> */}
                    </div>
                  </div>
                </div>
              </div>
              {/* change password */}
              <ChangePassword></ChangePassword>
              {/* change password */}
              <div className="col-lg-12 d-flex align-items-stretch">
                <div className="card w-100 border position-relative overflow-hidden mb-0">
                  <div className="card-body p-4">
                    <h4 className="card-title">Personal Details</h4>
                    <p className="card-subtitle mb-4">
                      To change your personal detail, edit and save from here
                    </p>
                    <Formik
                      initialValues={profileFormValues}
                      enableReinitialize
                      validationSchema={validation}
                      onSubmit={handleSubmit}
                    >
                      <Form
                        name="profile-update"
                        className="needs-validation"
                        autoComplete="off"
                      >
                        <div className="row">
                          <div className="col-lg-12">
                            <div className="row">
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <a
                                    data-bs-toggle="tooltip"
                                    data-bs-custom-class="custom-tooltip"
                                    data-bs-placement="right"
                                    data-bs-title="Full name of system administrator"
                                  >
                                    <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                  </a>
                                  <label htmlFor="name" className="form-label">
                                    Full Name{" "}
                                    <span className="un-validation">*</span>
                                  </label>
                                  <FormikField
                                    type="text"
                                    name="name"
                                    id="name"
                                    placeholder="Enter Full Name *"
                                    autoComplete="off"
                                    className="form-control"
                                  />
                                </div>
                              </div>
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <a
                                    data-bs-toggle="tooltip"
                                    data-bs-custom-class="custom-tooltip"
                                    data-bs-placement="right"
                                    data-bs-title="National ID Number of system administrator"
                                  >
                                    <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                  </a>
                                  <label htmlFor="qid" className="form-label">
                                    National ID Number{" "}
                                    <span className="un-validation">*</span>
                                  </label>
                                  <FormikField
                                    type="text"
                                    name="qid"
                                    id="qid"
                                    placeholder="Enter your National ID Number *"
                                    autoComplete="off"
                                    className="form-control"
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="col-lg-6 col-md-6 col-sm-12">
                              <div className="mb-3">
                                <a
                                  data-bs-toggle="tooltip"
                                  data-bs-custom-class="custom-tooltip"
                                  data-bs-placement="right"
                                  data-bs-title="Phone number of system administrator with phone code"
                                >
                                  <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                </a>
                                <label className="form-label">
                                  Phone Number{" "}
                                  <span className="un-validation">*</span>
                                </label>
                                <div className={isMobile ? "" : "row"}>
                                  <div className="col-lg-4 col-md-6 col-sm-12">
                                    <FormikField
                                      name="phone_code"
                                      id="phone_code"
                                      className=""
                                      type="select"
                                      options={countriesList}
                                    />
                                  </div>
                                  <div
                                    className={`col-lg-8 col-sm-12 ${
                                      isMobile ? "mt-2" : ""
                                    }`}
                                  >
                                    <FormikField
                                      type="number"
                                      name="phone"
                                      id="phone"
                                      placeholder="Your Phone Number *"
                                      autoComplete="off"
                                      className="form-control"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="mb-3">
                              <a
                                data-bs-toggle="tooltip"
                                data-bs-custom-class="custom-tooltip"
                                data-bs-placement="right"
                                data-bs-title="Email address of system administrator"
                              >
                                <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                              </a>
                              <label htmlFor="email" className="form-label">
                                Email Address{" "}
                                <span className="un-validation">*</span>
                              </label>
                              <FormikField
                                type="email"
                                name="email"
                                id="email"
                                placeholder="Your Email Address *"
                                autoComplete="off"
                                className="form-control"
                              />
                            </div>
                          </div>
                          <div className="col-12">
                            <div>
                              <a
                                data-bs-toggle="tooltip"
                                data-bs-custom-class="custom-tooltip"
                                data-bs-placement="right"
                                data-bs-title="Address of system administrator"
                              >
                                <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                              </a>
                              <label htmlFor="address" className="form-label">
                                Address <span className="un-validation">*</span>
                              </label>
                              <FormikField
                                type="text"
                                name="address"
                                id="address"
                                placeholder="Your Address *"
                                autoComplete="off"
                                className="form-control"
                              />
                            </div>
                          </div>
                          <div className="col-12">
                            <div className="d-flex align-items-center justify-content-end mt-4 gap-6">
                              <button className="btn btn-primary" type="submit">
                                <i className="ti ti-edit me-1"></i>
                                Update Personal Details
                              </button>
                            </div>
                          </div>
                        </div>
                      </Form>
                    </Formik>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <UseBootstrapTooltips reinitialize={true} />
    </>
  );
}
