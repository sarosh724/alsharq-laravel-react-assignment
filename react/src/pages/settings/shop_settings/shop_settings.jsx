import { Form, Formik } from "formik";
import FormikField from "../../../components/formikField";
import Breadcrumb from "../../../components/breadcrumb";
import {
  useGetShopSettingsQuery,
  useUpdateShopSettingsMutation,
} from "../../../feature/api/shopSettingsDataApiSlice";
import WebLoader from "../../../components/webLoader";
import { handleApiSuccess } from "../../../hooks/handleApiSucess";
import { handleApiErrors } from "../../../hooks/handleApiErrors";
import { useDispatch } from "react-redux";
import {
  setShopSettings,
  setShowWebLoader,
} from "../../../feature/slice/commonSlice";
import { useEffect } from "react";

export default function ShopSettings() {
  const activePage = "Shop Settings";
  const linkHref = "/dashboard";
  const dispatch = useDispatch();

  let { data: shopSettingsData, isLoading: isShopSettingsLoading } =
    useGetShopSettingsQuery();

  useEffect(() => {
    if (shopSettingsData) {
      dispatch(setShopSettings(shopSettingsData?.data));
    }
  }, [shopSettingsData, dispatch]);

  const [handleShopSettingUpdate] = useUpdateShopSettingsMutation();

  // handle submit action
  const handleSubmit = async (values) => {
    try {
      dispatch(setShowWebLoader(true));
      const settingsData = Object.keys(values).map((key) => {
        const rawValue = values[key];
        return {
          shop_settings_id: parseInt(key.split("_")[1]),
          shop_settings_value: Array.isArray(rawValue)
            ? rawValue.join(",") // Convert array to comma-separated string
            : rawValue,
        };
      });

      const resp = await handleShopSettingUpdate(settingsData[0]).unwrap();
      handleApiSuccess(resp);
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };

  /* **************** Web Loader  ******************* */
  if (isShopSettingsLoading) return <WebLoader />;
  /* **************** End Web Loader  ******************* */

  return (
    <>
      <div className="container-fluid">
        <Breadcrumb activePage={activePage} linkHref={linkHref} />
        <Formik
          initialValues={shopSettingsData?.data?.reduce((acc, setting) => {
            const key = `settings_${setting.id}`;
            if (setting.type === "checkbox") {
              acc[key] = setting.value ? setting.value.split(",") : [];
            } else {
              acc[key] = setting.value || "";
            }
            return acc;
          }, {})}
          enableReinitialize={true}
          validationSchema={null}
          onSubmit={handleSubmit}
        >
          {(formikProps) => {
            return (
              <>
                <Form
                  name="shop-settings-form"
                  className="needs-validation"
                  autoComplete="on"
                >
                  {shopSettingsData?.data?.map((settings, index) => (
                    <div className="card" key={index}>
                      <div className="card-body">
                        <div className="card border p-4 mb-3">
                          <label className="form-label">{settings.title}</label>
                          <p>{settings?.detail}</p>

                          {/* Radio Button */}
                          {settings?.type === "radio" &&
                            settings?.options?.length > 0 && (
                              <div className="d-flex flex-column gap-2">
                                {settings.options.map((option) => (
                                  <div key={option.id} className="form-check">
                                    <FormikField
                                      type="radio"
                                      name={`settings_${settings.id}`}
                                      id={`option_${option.id}`}
                                      value={option.id.toString()}
                                      checked={
                                        formikProps.values[
                                          `settings_${settings.id}`
                                        ] === option.id.toString()
                                      }
                                      className="form-check-input"
                                      onChange={() =>
                                        formikProps.setFieldValue(
                                          `settings_${settings.id}`,
                                          option.id.toString()
                                        )
                                      }
                                      disabled="true"
                                    />
                                    <label
                                      htmlFor={`option_${option.id}`}
                                      className="form-check-label"
                                    >
                                      {option.title}
                                      <small className="d-block text-muted">
                                        {option.detail}
                                      </small>
                                    </label>
                                  </div>
                                ))}
                              </div>
                            )}

                          {/* Checkbox */}
                          {settings?.type === "checkbox" && (
                            <div className="d-flex flex-column gap-2">
                              {settings.options.map((option, index) => {
                                const fieldName = `settings_${settings.id}`;
                                const fieldValue =
                                  formikProps.values[fieldName] || [];

                                const isChecked = fieldValue.includes(
                                  option.id.toString()
                                );

                                const handleCheckboxChange = () => {
                                  const newValue = isChecked
                                    ? fieldValue.filter(
                                        (val) => val !== option.id.toString()
                                      )
                                    : [...fieldValue, option.id.toString()];
                                  formikProps.setFieldValue(
                                    fieldName,
                                    newValue
                                  );
                                };

                                return (
                                  <div key={option.id} className="form-check">
                                    <FormikField
                                      type="checkbox"
                                      name={fieldName}
                                      id={`option_${option.id}_${index}`}
                                      value={option.id.toString()}
                                      checked={isChecked}
                                      className="form-check-input"
                                      onChange={handleCheckboxChange}
                                      disabled="true"
                                    />
                                    <label
                                      htmlFor={`option_${option.id}_${index}`}
                                      className="form-check-label"
                                    >
                                      {option.title}
                                      <small className="d-block text-muted">
                                        {option.detail}
                                      </small>
                                    </label>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Textarea */}
                          {settings?.type === "textarea" && (
                            <FormikField
                              type="textarea"
                              name={`settings_${settings.id}`}
                              id={`settings_${settings.id}`}
                              placeholder=""
                              className="form-control"
                              disabled="true"
                            />
                          )}

                          {/* Text Input */}
                          {settings?.type === "text" && (
                            <FormikField
                              type="text"
                              name={`settings_${settings.id}`}
                              id={`settings_${settings.id}`}
                              placeholder=""
                              className="form-control"
                              disabled="true"
                            />
                          )}

                          {/* <div className="col-12">
                                <div className="d-flex align-items-center justify-content-end mt-4 gap-6">
                                  <button
                                    className="btn btn-primary"
                                    type="button"
                                    onClick={() =>
                                      handleSubmit({
                                        [`settings_${settings.id}`]:
                                          formikProps.values[
                                            `settings_${settings.id}`
                                          ],
                                      })
                                    }
                                  >
                                    <i className="ti ti-edit me-1"></i>
                                    Update Setting
                                  </button>
                                </div>
                              </div> */}
                        </div>
                      </div>
                    </div>
                  ))}
                </Form>
              </>
            );
          }}
        </Formik>
      </div>
    </>
  );
}
