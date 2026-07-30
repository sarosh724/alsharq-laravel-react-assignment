import { useEffect, useState } from "react";

import { Formik, Form, Field } from "formik";
import * as yup from "yup";
import FormikField from "../../components/formikField";

import { handleApiErrors } from "../../hooks/handleApiErrors";
import { handleApiSuccess } from "../../hooks/handleApiSucess";
import Breadcrumb from "../../components/breadcrumb";
import MapComponent from "../../components/map_component";
import {
  useGetShopInfoQuery,
  useUpdateShopInfoMutation,
  useUpdateShopLogoMutation,
} from "../../feature/api/shopDataApiSlice";
import { useDispatch, useSelector } from "react-redux";
import UseBootstrapTooltips from "../../components/custom/use_bootstrap_tooltips";
import { getCountriesListForPhone } from "../../utils/countryUtils";
import { setShopLogo } from "../../feature/slice/authSlice";
import { useNavigate, useSearchParams } from "react-router-dom";
import Fancybox from "../../components/custom/use_fancy_box";
import { setShowWebLoader } from "../../feature/slice/commonSlice";
import ShopHistory from "./shop_history";

const initialValues = {
  shop_name: "",
  shop_name_ar: "",
  shop_phone_code: "",
  shop_phone: "",
  alternate_shop_phone_code: "",
  alternate_shop_phone: "",
  shop_email: "",
  shop_location: "",
  shop_location_ar: "",
  shop_address: "",
  shop_address_ar: "",
  shop_currency: "",
};

const validation = yup.object().shape({
  shop_name: yup.string().required().label("Shop Name in English"),
  shop_name_ar: yup.string().required().label("Shop Name in Arabic"),
  shop_phone: yup
    .string()
    .matches(/^\d*$/, "phone number must contain only digits")
    .length(8)
    .required()
    .label("Phone Number"),
  shop_phone_code: yup.string().required().label("Shop Phone Code"),
  alternate_shop_phone_code: yup.string().label("Alternate Phone Number"),
  alternate_shop_phone: yup
    .string()
    .matches(/^\d*$/, "Alternate phone number must contain only digits")
    .label("Alternate Phone Number"),
  shop_email: yup.string().email().required().label("Email Address"),
  shop_location: yup.string().required().label("Shop location in English"),
  shop_location_ar: yup.string().required().label("Shop location in Arabic"),
  shop_address: yup.string().required().label("Shop address in English"),
  shop_address_ar: yup.string().required().label("Shop address in Arabic"),
});

const shopLogoValidation = yup.object().shape({
  shop_logo: yup
    .mixed()
    .required()
    .label("Shop Logo")
    .test(
      "format",
      "Shop Logo must be a JPG or PNG file",
      (value) => value && value.type.includes("image/")
    ),
});
export default function ShopProfile() {
  const navigate = useNavigate();
  const activePage = "Shop Profile";
  const linkHref = "/dashboard";
  const { data, isLoading, isError, error } = useGetShopInfoQuery();

  useEffect(() => {
    if (isError) {
      handleApiErrors(error);
      navigate("/account");
    }
  }, [isError, error, navigate]);

  const isMobile = useSelector((state) => state.appConfig.isMobile);
  const [locations, setLocation] = useState({
    lat: 25.4090082,
    lng: 51.5042926,
  });
  const dispatch = useDispatch();
  useEffect(() => {
    setLocation({
      lat: parseFloat(data?.data?.latitude) || 25.4090082,
      lng: parseFloat(data?.data?.longitude) || 51.5042926,
    });
  }, [data?.data]);

  /* **************** Start list all countries ******************* */

  const countries = useSelector((state) => state.commonState.countries);
  const countriesList = getCountriesListForPhone(countries);

  /* **************** End list all countries ******************* */

  const [shopValues, setShopValues] = useState(initialValues);

  // Update profileFormValues when data is available
  useEffect(() => {
    if (data?.data) {
      setShopValues({
        shop_name: data?.data?.shop_name || "",
        shop_name_ar: data?.data?.shop_name_ar || "",
        shop_phone_code: data?.data?.shop_phone_code || "",
        shop_phone: data?.data?.shop_phone || "",
        alternate_shop_phone_code: data?.data?.alternate_shop_phone_code || "",
        alternate_shop_phone: data?.data?.alternate_shop_phone || "",
        shop_email: data?.data?.shop_email || "",
        shop_location: data?.data?.shop_location || "",
        shop_location_ar: data?.data?.shop_location_ar || "",
        shop_address: data?.data?.shop_address || "",
        shop_address_ar: data?.data?.shop_address_ar || "",
        shop_currency: data?.data?.country_currency_code || "",
      });
    }
  }, [data?.data]);

  useEffect(() => {
    if (!isError) return;
    handleApiErrors(error);
  }, [isError, error]);

  const [handleUpdateShopApi] = useUpdateShopInfoMutation();
  const handleSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        latitude: String(locations.lat),
        longitude: String(locations.lng),
      };
      const resp = await handleUpdateShopApi(updatedBody).unwrap();
      handleApiSuccess(resp);
    } catch (error) {
      handleApiErrors(error);
      setShopValues(body);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

  const [handleShopLogoSubmitApi] = useUpdateShopLogoMutation();
  const handleShopLogoSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const formData = new FormData();

      for (const [key, value] of Object.entries(body)) {
        if (key === "shop_logo" && value) {
          formData.append(key, value);
        }
      }
      const resp = await handleShopLogoSubmitApi(formData).unwrap();

      dispatch(setShopLogo(resp.data?.shop_logo));
      handleApiSuccess(resp);
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

  /* **************** Tab Management ******************* */
  const [searchParams, setSearchParams] = useSearchParams();

  const allowedTabs = ["shop-details", "shop-history"];
  const defaultTab = "shop-details";

  const urlTab = searchParams.get("tab");

  const initialTab = allowedTabs.includes(urlTab) ? urlTab : defaultTab;

  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (searchParams.get("tab") !== activeTab) {
      setSearchParams({ tab: activeTab }, { replace: true });
    }
  }, [activeTab, searchParams, setSearchParams]);

  const handleTabClick = (tabName) => {
    setActiveTab(tabName);
  };
  /* **************** End Tab Management ******************* */

  useEffect(() => {
    dispatch(setShowWebLoader(isLoading));
  }, [isLoading, dispatch]);

  return (
    <>
      <div className="container-fluid">
        <Breadcrumb activePage={activePage} linkHref={linkHref} />
        <div className="card">
          <div className="card-body">
            <div className="row">
              <div className="col-lg-12 d-flex align-items-stretch">
                <div className="card w-100 border position-relative overflow-hidden">
                  <div className="card-body p-4">
                    <h4 className="card-title">Change Shop logo</h4>
                    <p className="card-subtitle mb-4">
                      Change your Shop logo from here
                    </p>
                    <div className="text-center">
                      <div className="shopLogoImageContainer">
                        <div className="shopLogoImage">
                          <Fancybox options={{ infinite: false }}>
                            <img
                              style={{ cursor: "pointer" }}
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Click To Open In Image Viewer"
                              src={data?.data?.shop_logo}
                              alt="Shop Logo"
                              className="img-fluid"
                              data-fancybox="gallery"
                            />
                          </Fancybox>
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center my-4 gap-6">
                        <Formik
                          initialValues={{ shop_logo: null }}
                          onSubmit={handleShopLogoSubmit}
                          validationSchema={shopLogoValidation}
                        >
                          <Form
                            name="shop-logo-update"
                            autoComplete="off"
                            encType="multipart/form-data"
                          >
                            <FormikField
                              type="file"
                              name="shop_logo"
                              id="shop_logo"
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
              <div className="col-lg-12 d-flex align-items-stretch">
                <div className="card w-100 border position-relative overflow-hidden mb-0">
                  <div className="tab-content" id="pills-tabContent">
                    <div
                      className="tab-pane fade show active"
                      id="pills-account"
                      role="tabpanel"
                      aria-labelledby="pills-account-tab"
                      tabIndex="0"
                    >
                      <ul
                        className="nav nav-pills user-profile-tab"
                        id="pills-tab"
                        role="tablist"
                      >
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                              activeTab === "shop-details" ? "active" : ""
                            }`}
                            type="button"
                            onClick={() => handleTabClick("shop-details")}
                          >
                            <i className="ti ti-building me-2 fs-6"></i>
                            <span className="d-none d-md-block">
                              Shop Details
                            </span>
                          </button>
                        </li>
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                              activeTab === "shop-history" ? "active" : ""
                            }`}
                            type="button"
                            onClick={() => handleTabClick("shop-history")}
                          >
                            <i className="ti ti-history me-2 fs-6"></i>
                            <span className="d-none d-md-block">
                              Shop History
                            </span>
                          </button>
                        </li>
                      </ul>
                      {activeTab === "shop-details" && (
                        <div className="card-body p-4">
                          <h4 className="card-title">Shop Details</h4>
                          <p className="card-subtitle mb-4">
                            To change your shop detail , edit and save from here
                          </p>
                          <Formik
                            initialValues={shopValues}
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
                                <div className="col-lg-6">
                                  <div className="mb-3">
                                    <a
                                      data-bs-toggle="tooltip"
                                      data-bs-custom-class="custom-tooltip"
                                      data-bs-placement="bottom"
                                      data-bs-title="Shop Name in English"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label
                                      htmlFor="shop_name"
                                      className="form-label"
                                    >
                                      Shop Name in English{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <FormikField
                                      type="text"
                                      name="shop_name"
                                      id="shop_name"
                                      placeholder="Shop Name  in English *"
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
                                      data-bs-placement="bottom"
                                      data-bs-title="Shop Name in Arabic"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label
                                      htmlFor="shop_name_ar"
                                      className="form-label"
                                    >
                                      Shop Name in Arabic{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <FormikField
                                      type="text"
                                      name="shop_name_ar"
                                      id="shop_name_ar"
                                      placeholder="Shop Name in Arabic *"
                                      autoComplete="off"
                                      className="form-control"
                                    />
                                  </div>
                                </div>
                                <div className="col-lg-6 col-sm-12">
                                  <div className="mb-3">
                                    <a
                                      data-bs-toggle="tooltip"
                                      data-bs-custom-class="custom-tooltip"
                                      data-bs-placement="bottom"
                                      data-bs-title="Shop Phone Number With Phone Code"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label className="form-label">
                                      Shop Phone Number{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <div className={isMobile ? "" : "row"}>
                                      <div className="col-lg-4 col-sm-12">
                                        <FormikField
                                          name="shop_phone_code"
                                          id="shop_phone_code"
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
                                          name="shop_phone"
                                          id="shop_phone"
                                          placeholder="Shop Phone Number *"
                                          autoComplete="off"
                                          className="form-control"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="col-lg-6 col-sm-12">
                                  <div className="mb-3">
                                    <a
                                      data-bs-toggle="tooltip"
                                      data-bs-custom-class="custom-tooltip"
                                      data-bs-placement="bottom"
                                      data-bs-title="Alternative Shop Phone Number With Phone Code"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label className="form-label">
                                      Alternate Shop Phone Number{" "}
                                    </label>
                                    <div className={isMobile ? "" : "row"}>
                                      <div className="col-lg-4 col-sm-12">
                                        <FormikField
                                          type="select"
                                          className=""
                                          id="alternate_shop_phone_code"
                                          name="alternate_shop_phone_code"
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
                                          name="alternate_shop_phone"
                                          id="alternate_shop_phone"
                                          placeholder="Alternate Shop Phone Number "
                                          autoComplete="off"
                                          className="form-control"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="col-lg-6">
                                  <div className="mb-3">
                                    <a
                                      data-bs-toggle="tooltip"
                                      data-bs-custom-class="custom-tooltip"
                                      data-bs-placement="bottom"
                                      data-bs-title="Shop Email Address"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label
                                      htmlFor="shop_email"
                                      className="form-label"
                                    >
                                      Shop Email Address{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <FormikField
                                      type="email"
                                      name="shop_email"
                                      id="shop_email"
                                      placeholder="Shop Email Address *"
                                      autoComplete="off"
                                      className="form-control"
                                    />
                                  </div>
                                </div>
                                <div className="col-lg-6">
                                  <div className="mb-3">
                                    <label
                                      htmlFor="shop_currency"
                                      className="form-label"
                                    >
                                      Shop Currency{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <FormikField
                                      type="text"
                                      name="shop_currency"
                                      id="shop_currency"
                                      placeholder="Shop Currency *"
                                      autoComplete="off"
                                      className="form-control"
                                      disabled={true}
                                    />
                                  </div>
                                </div>
                                <div className="col-lg-6">
                                  <div className="mb-3">
                                    <a
                                      data-bs-toggle="tooltip"
                                      data-bs-custom-class="custom-tooltip"
                                      data-bs-placement="bottom"
                                      data-bs-title="Shop Location in English"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label
                                      htmlFor="shop_location"
                                      className="form-label"
                                    >
                                      Shop Location in English{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <FormikField
                                      type="text"
                                      name="shop_location"
                                      id="shop_location"
                                      placeholder="Shop Location  in English *"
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
                                      data-bs-placement="bottom"
                                      data-bs-title="Shop Location in Arabic"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label
                                      htmlFor="shop_location_ar"
                                      className="form-label"
                                    >
                                      Shop Location in Arabic{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <FormikField
                                      type="text"
                                      name="shop_location_ar"
                                      id="shop_location_ar"
                                      placeholder="Shop Location  in Arabic *"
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
                                      data-bs-placement="bottom"
                                      data-bs-title="Shop Address in English"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label
                                      htmlFor="shop_address"
                                      className="form-label"
                                    >
                                      Shop Address in English{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <FormikField
                                      type="text"
                                      name="shop_address"
                                      id="shop_address"
                                      placeholder="Shop Address  in English *"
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
                                      data-bs-placement="bottom"
                                      data-bs-title="Shop Address in Arabic"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label
                                      htmlFor="shop_address_ar"
                                      className="form-label"
                                    >
                                      Shop Address in Arabic{" "}
                                      <span className="un-validation">*</span>
                                    </label>
                                    <FormikField
                                      type="text"
                                      name="shop_address_ar"
                                      id="shop_address_ar"
                                      placeholder="Shop Address  in Arabic *"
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
                                      data-bs-placement="bottom"
                                      data-bs-title="Choose Shop Location in Google Map"
                                    >
                                      <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                                    </a>
                                    <label
                                      htmlFor="branch_address_ar"
                                      className="form-label"
                                    >
                                      Choose Shop Location in Google Map
                                    </label>
                                    <Field>
                                      {({
                                        form: { values, setFieldValue },
                                      }) => {
                                        return (
                                          <MapComponent
                                            location={locations}
                                            setLocation={setLocation}
                                          />
                                        );
                                      }}
                                    </Field>
                                  </div>
                                </div>
                              </div>
                              <div className="col-12">
                                <div className="d-flex align-items-center justify-content-end mt-4 gap-6">
                                  <button
                                    className="btn btn-primary"
                                    type="submit"
                                  >
                                    <i className="ti ti-edit me-1"></i>
                                    Update Shop Details
                                  </button>
                                </div>
                              </div>
                            </Form>
                          </Formik>
                        </div>
                      )}
                      {activeTab === "shop-history" && (
                        <ShopHistory></ShopHistory>
                      )}
                    </div>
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
