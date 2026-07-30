import { Formik, Form } from "formik";
import FormikField from "../../../components/formikField";
import MapComponent from "../../../components/map_component";
import * as yup from "yup";
import {
  useGetSingleShopBranchesQuery,
  useUpdateShopBranchMutation,
} from "../../../feature/api/branchDataApiSlice";
import { useEffect, useMemo, useRef, useState } from "react";
import { handleCustomError } from "../../../hooks/handleCustomError";
import { handleApiSuccess } from "../../../hooks/handleApiSucess";
import { handleApiErrors } from "../../../hooks/handleApiErrors";
import { useDispatch, useSelector } from "react-redux";
import UseBootstrapTooltips from "../../../components/custom/use_bootstrap_tooltips";
import { getCountriesListForPhone } from "../../../utils/countryUtils";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { setShowWebLoader } from "../../../feature/slice/commonSlice";
import BranchHistory from "../history/branch_history";

const initialValues = {
  branch_type: "",
  branch_name: "",
  branch_name_ar: "",
  branch_phone_code: "",
  branch_phone: "",
  alternate_branch_phone_code: "",
  alternate_branch_phone: "",
  branch_email: "",
  branch_location: "",
  branch_location_ar: "",
  branch_address: "",
  branch_address_ar: "",
  status: "",
};

const validation = yup.object().shape({
  branch_type: yup.string().required().label("Branch Type"),
  branch_name: yup.string().required().label("Branch Name in English"),
  branch_name_ar: yup.string().required().label("Branch Name in Arabic"),
  branch_phone_code: yup.string().required().label("Phone Code"),
  branch_phone: yup
    .string()
    .matches(/^\d*$/, "phone number must contain only digits")
    .length(8)
    .required()
    .label("Phone Number"),
  alternate_branch_phone_code: yup.string().label("Alternate Phone Number"),
  alternate_branch_phone: yup
    .string()
    .matches(/^\d*$/, "Alternate phone number must contain only digits")
    .label("Alternate Phone Number"),
  branch_email: yup.string().email().required().label("Email Address"),
  branch_location: yup.string().required().label("Branch location in English"),
  branch_location_ar: yup
    .string()
    .required()
    .label("Branch location in Arabic"),
  branch_address: yup.string().required().label("Branch address in English"),
  branch_address_ar: yup.string().required().label("Branch address in Arabic"),
  status: yup.string().label("Branch Status"),
});

export default function EditBranch({ branchId }) {
    const navigation = useNavigate();
    const dispatch = useDispatch();
    const scrollBottomRef = useRef(null);
    const scrollToBottom = () => {
      scrollBottomRef.current.scrollIntoView({ behavior: "smooth" });
    };

    const [locations, setLocation] = useState({
        lat: 25.4090082,
        lng: 51.5042926,
    });

    const isMobile = useSelector((state) => state.appConfig.isMobile);

    /* **************** Start fetching single branch data ******************* */
    let { data: singleBranch, isLoading: isBranchLoading } =
    useGetSingleShopBranchesQuery({
        branch_id: branchId,
    });

    const branchData = useMemo(() => {
    return singleBranch?.data || null;
  }, [singleBranch]);

  /* **************** Start fetching single branch data ******************* */

  // get countries form global state
  const countries = useSelector((state) => state.commonState.countries);
  const countriesList = getCountriesListForPhone(countries);

  useEffect(() => {
    if (isBranchLoading) return;

    if (!branchData) {
      handleCustomError("Error was found, please try again later!");
      navigation("/branchList");
    } else {
      setLocation({
        lat: parseFloat(branchData?.latitude) || 25.4090082,
        lng: parseFloat(branchData?.longitude) || 51.5042926,
      });
    }
  }, [isBranchLoading, branchData, navigation]);

  // get Branch type
  const branchTypesResp = useSelector((state) => state.commonState.branchTypes);
  const branchTypes = branchTypesResp?.data || [];
  const branchTypesAry = branchTypes.map((type) => ({
    value: type.id,
    label: type.branch_type,
  }));

  const branchStatusResp = useSelector(
    (state) => state.commonState.branchStatus
  );
  const branchStatus = branchStatusResp?.data || [];
  const branchStatusAry = branchStatus.map((values) => ({
    value: values.id,
    label: values.status,
  }));

  const [editBranchValues, setEditBranchValues] = useState(initialValues);
  
  // Update when data is available
  useEffect(() => {
    if (branchData) {
      setEditBranchValues({
        branch_type: branchData?.branch_type || "",
        branch_name: branchData?.branch_name || "",
        branch_name_ar: branchData?.branch_name_ar || "",
        branch_phone_code: branchData?.branch_phone_code || "",
        branch_phone: branchData?.branch_phone || "",
        alternate_branch_phone_code:
        branchData?.alternate_branch_phone_code || "",
        alternate_branch_phone: branchData?.alternate_branch_phone || "",
        branch_email: branchData?.branch_email || "",
        branch_location: branchData?.branch_location || "",
        branch_location_ar: branchData?.branch_location_ar || "",
        branch_address: branchData?.branch_address || "",
        branch_address_ar: branchData?.branch_address_ar || "",
        status: branchData?.status || "",
      });
    }
  }, [branchData]);

  const [handleUpdateBranchApi] =
    useUpdateShopBranchMutation();
  const formSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));
      const updatedBody = {
        ...body,
        branch_id: parseInt(branchData?.id),
        branch_type: parseInt(body.branch_type), // Convert branch_type to an integer
        latitude: String(locations.lat),
        longitude: String(locations.lng),
        status: parseInt(body.status),
      };
      const resp = await handleUpdateBranchApi(updatedBody).unwrap();
      handleApiSuccess(resp);
      navigation("/branchList"); // Redirect to the desired page
    } catch (error) {
      handleApiErrors(error);
      setEditBranchValues(body);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

    /* **************** Start Web Loader  ******************* */

    useEffect(() => {
      dispatch(setShowWebLoader(isBranchLoading));
    }, [isBranchLoading, dispatch]);
    /* **************** End Web Loader  ******************* */

    return (
      <>
        <div className="row">
          <div className="col-lg-12 d-flex align-items-stretch">
            <div className="card w-100 border position-relative overflow-hidden mb-0">
              <div className="card-body p-4">
                <h4 className="card-title">Edit Branch Details</h4>
                <p className="card-subtitle mb-4">
                  To update Branch Details, edit details and save from here
                  <br></br>
                  <small
                    onClick={scrollToBottom}
                    className="link-info"
                    style={{ cursor: "pointer" }}
                  >
                    <em>*click here to view branch history</em>
                  </small>
                </p>

                <Formik
                  initialValues={editBranchValues}
                  enableReinitialize
                  validationSchema={validation}
                  onSubmit={formSubmit}
                >
                  {({ handleSubmit }) => (
                    <Form
                      name="branch-update"
                      className="needs-validation"
                      autoComplete="off"
                    >
                      <div className="row">
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Choose Branch Type"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label htmlFor="branch_type" className="form-label">
                              Branch Type{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              name="branch_type"
                              id="branch_type"
                              className=""
                              type="select"
                              options={branchTypesAry}
                            />
                          </div>
                        </div>
                        <div className="col-lg-6">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Branch Name In English"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label htmlFor="branch_name" className="form-label">
                              Branch Name in English{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              type="text"
                              name="branch_name"
                              id="branch_name"
                              placeholder="Branch Name in English *"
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
                              data-bs-title="Branch Name In Arabic"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="branch_name_ar"
                              className="form-label"
                            >
                              Branch Name in Arabic{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              type="text"
                              name="branch_name_ar"
                              id="branch_name_ar"
                              placeholder="Branch Name in Arabic *"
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
                              data-bs-placement="right"
                              data-bs-title="Branch Phone Number With Phone Code"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label className="form-label">
                              Branch Phone Number{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <div className={isMobile ? "" : "row"}>
                              <div className="col-lg-4 col-sm-12">
                                <FormikField
                                  name="branch_phone_code"
                                  id="branch_phone_code"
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
                                  name="branch_phone"
                                  id="branch_phone"
                                  placeholder="Branch Phone Number *"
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
                              data-bs-placement="right"
                              data-bs-title="Alternate Branch Phone Number With Phone Code"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label className="form-label">
                              Alternate Branch Phone Number{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <div className={isMobile ? "" : "row"}>
                              <div className="col-lg-4 col-sm-12">
                                <FormikField
                                  name="alternate_branch_phone_code"
                                  id="alternate_branch_phone_code"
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
                                  name="alternate_branch_phone"
                                  id="alternate_branch_phone"
                                  placeholder="Alternate Branch Phone Number"
                                  autoComplete="off"
                                  className="form-control"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-lg-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Branch Email Address"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="branch_email"
                              className="form-label"
                            >
                              Branch Email Address{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              type="email"
                              name="branch_email"
                              id="branch_email"
                              placeholder="Branch Email Address *"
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
                              data-bs-title="Branch Location In English"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="branch_location"
                              className="form-label"
                            >
                              Branch Location in English{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              type="text"
                              name="branch_location"
                              id="branch_location"
                              placeholder="Branch Location  in English  *"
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
                              data-bs-title="Branch Location In Arabic"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="branch_location_ar"
                              className="form-label"
                            >
                              Branch Location in Arabic{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              type="text"
                              name="branch_location_ar"
                              id="branch_location_ar"
                              placeholder="Branch Location  in Arabic  *"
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
                              data-bs-title="Branch Address In English"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="branch_address"
                              className="form-label"
                            >
                              Branch Address in English{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              type="text"
                              name="branch_address"
                              id="branch_address"
                              placeholder="Branch Address in English  *"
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
                              data-bs-title="Branch Address In Arabic"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label
                              htmlFor="branch_address_ar"
                              className="form-label"
                            >
                              Branch Address in Arabic{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              type="text"
                              name="branch_address_ar"
                              id="branch_address_ar"
                              placeholder="Branch Address in Arabic  *"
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
                              data-bs-title="Choose Branch Location In Google Maps"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label htmlFor="branch_map" className="form-label">
                              Choose Branch Location in Google Map{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <MapComponent
                              location={locations}
                              setLocation={setLocation}
                            />
                          </div>
                        </div>
                        <div className="col-lg-12 col-sm-12">
                          <div className="mb-3">
                            <a
                              data-bs-toggle="tooltip"
                              data-bs-custom-class="custom-tooltip"
                              data-bs-placement="right"
                              data-bs-title="Choose Branch Status"
                            >
                              <i className="ti ti-info-circle fs-4 text-primary me-2 flex-shrink-0"></i>
                            </a>
                            <label htmlFor="status" className="form-label">
                              Branch Status{" "}
                              <span className="un-validation">*</span>
                            </label>
                            <FormikField
                              name="status"
                              id="status"
                              className=""
                              type="select"
                              options={branchStatusAry}
                            />
                          </div>
                        </div>
                        <div className="col-12">
                          <div className="d-flex align-items-center justify-content-end mt-4 gap-6">
                            <button
                              className="btn btn-primary"
                              onClick={handleSubmit}
                            >
                              <i className="ti ti-edit me-1"></i>
                              Update Branch Details
                            </button>
                          </div>
                        </div>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3" ref={scrollBottomRef}>
          <BranchHistory branch_id={branchId} />
        </div>
        <UseBootstrapTooltips reinitialize={true} />
      </>
    );
}

EditBranch.propTypes = {
  branchId: PropTypes.number,
}