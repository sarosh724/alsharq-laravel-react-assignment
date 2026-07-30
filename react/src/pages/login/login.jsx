import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useLoginMutation } from "../../feature/api/authApiSlice";
import { handleApiErrors } from "../../hooks/handleApiErrors";

import { Formik, Form } from "formik";
import * as yup from "yup";
import FormikField from "../../components/formikField";
import { useDispatch } from "react-redux";
import {
  setToken,
  setUserType,
  setShopInfo,
  setUserId,
  setUser,
  setUserProfileImage,
  setShopLogo,
  setIsBranchFilterActive,
} from "../../feature/slice/authSlice";
import { setMenuModule } from "../../feature/slice/appConfigSlice";
// import { useLazyGetCountriesQuery } from "../../feature/api/countriesDataApiSlice";
import {
  // setBranchStatuses,
  // setBranchTypes,
  // setCountries,
  // setGeneralStatuses,
  // setSupplierInvoiceStatuses,
  // setSupplierInvoiceTypes,
  // setPurchaseInvoiceStatuses,
  // setPurchaseInvoiceTypes,
  // setShopStatuses,
  // setStaffStatuses,
  // setUserStatuses,
  // setQuotationStatuses,
  // setSaleStatuses,
  // setPaymentStatuses,
  // setPaymentMethod,
  // setPaymentTypes,
  // setInventorySourceList,
  // setInventoryHistorySourceList,
  // setStockTransferStatuses,
  // setUserTypes,
  // setSaleReturnTypes,
  // setSaleReturnStatus,
  // setWarrantyStatus,
  // setSupplierTypes,
  // setSupplierStatusTransitionFlow,
  // setInventoryTransferStatusTransitionFlow,
  // setShopSettings,
  // setQuotationStatusTransitionFlow,
  setShowWebLoader,
} from "../../feature/slice/commonSlice";
// import {
//   useLazyGetBranchStatusQuery,
//   useLazyGetGeneralStatusQuery,
//   useLazyGetInventoryTransferStatusTransitionFlowQuery,
//   useLazyGetQuotationStatusTransitionFlowQuery,
//   useLazyGetShopStatusQuery,
//   useLazyGetStaffStatusQuery,
//   useLazyGetStockTransferStatusQuery,
//   useLazyGetSupplierStatusTransitionFlowQuery,
//   useLazyGetUserStatusQuery,
// } from "../../feature/api/statusApiSlice";
// import { useLazyGetbranchTypesQuery } from "../../feature/api/branchDataApiSlice";
// import { useLazyGetShopInfoQuery } from "../../feature/api/shopDataApiSlice";
// import {
//   useLazyGetSupplierInvoiceStatusesQuery,
//   useLazyGetSupplierInvoiceTypeListQuery,
// } from "../../feature/api/supplierInvoiceDataApiSlice";
// import {
//   useLazyGetPurchaseInvoiceStatusesQuery,
//   useLazyGetPurchaseInvoiceTypeListQuery,
// } from "../../feature/api/purchaseInvoiceDataApiSlice";
// import { useLazyGetQuotationStatusesQuery } from "../../feature/api/quotationDataApiSlice";
// import { useLazyGetSaleStatusesQuery, useLazyGetWarrantyStatusesQuery } from "../../feature/api/saleDataApiSlice";
// import { useLazyGetPaymentMethodQuery, useLazyGetPaymentStatusesQuery, useLazyGetPaymentTypesQuery } from "../../feature/api/paymentDataApiSlice";
// import { useLazyGetUserTypeQuery } from "../../feature/api/userProfileDataApiSlice";
// import { useLazyGetSaleReturnStatusesQuery, useLazyGetSaleReturnTypesQuery } from "../../feature/api/saleReturnDataApiSlice";
// import { useLazyGetSupplierTypeQuery } from "../../feature/api/supplierDataApiSlice";
// import { useLazyGetShopSettingsQuery } from "../../feature/api/shopSettingsDataApiSlice";
import { useEffect } from "react";
const initValues = {
  email: "",
  password: "",
};

const validation = yup.object().shape({
  email: yup.string().email().required().label("Email Address"),
  password: yup.string().required("Password is required!").label("Password"),
});

export default function Home() {
  
  const [handleLoginApi] = useLoginMutation();
  // const [triggerGetCountries] = useLazyGetCountriesQuery();
  // const [triggerGetGeneralStatuses] = useLazyGetGeneralStatusQuery();
  // const [triggerGetBranchStatuses] = useLazyGetBranchStatusQuery();
  // const [triggerGetStaffStatuses] = useLazyGetStaffStatusQuery();
  // const [triggerGetUserStatuses] = useLazyGetUserStatusQuery();
  // const [triggerGetShopStatuses] = useLazyGetShopStatusQuery();
  // const [triggerGetBranchTypes] = useLazyGetbranchTypesQuery();
  // const [triggerGetShopInfo] = useLazyGetShopInfoQuery();
  // const [triggerGetSupplierInvoiceTypes] =
  //   useLazyGetSupplierInvoiceTypeListQuery();
  // const [triggerGetSupplierInvoiceStatuses] =
  //   useLazyGetSupplierInvoiceStatusesQuery();
  // const [triggerGetPurchaseInvoiceTypes] =
  //   useLazyGetPurchaseInvoiceTypeListQuery();
  // const [triggerGetPurchaseInvoiceStatuses] =
  //   useLazyGetPurchaseInvoiceStatusesQuery();
  // const [triggerGetQuotationStatuses] =
  //   useLazyGetQuotationStatusesQuery();
  // const [triggerGetSaleStatuses] = useLazyGetSaleStatusesQuery();
  // const [triggerGetPaymentStatuses] = useLazyGetPaymentStatusesQuery();
  // const [triggerGetPaymentMethods] = useLazyGetPaymentMethodQuery();
  // const [triggerGetPaymentTypes] = useLazyGetPaymentTypesQuery();
  // const [triggerGetUserType] = useLazyGetUserTypeQuery();
  // const [triggerGetStockTransferStatuses] =
  //   useLazyGetStockTransferStatusQuery();
  // const [triggerGetSaleReturnTypes] = useLazyGetSaleReturnTypesQuery();
  // const [triggerGetSaleReturnStatuses] = useLazyGetSaleReturnStatusesQuery();
  // const [triggerGetwarrantyStatuses] = useLazyGetWarrantyStatusesQuery();
  // const [triggerGetSupplierTypes] = useLazyGetSupplierTypeQuery();
  // const [triggerGetSupplierStatusTransitionFlow] =
  //   useLazyGetSupplierStatusTransitionFlowQuery();
  // const [triggerGetInventoryTransferStatusTransitionFlow] =
  //   useLazyGetInventoryTransferStatusTransitionFlowQuery();
  // const [triggerGetQuotationStatusTransitionFlow] =
  //   useLazyGetQuotationStatusTransitionFlowQuery();
  //   const [triggerGetShopSettings] = useLazyGetShopSettingsQuery();

  const navigate = useNavigate(); // Initialize the navigation hook
  const dispatch = useDispatch(); // Initialize the dispatch hook
  
  useEffect(() => {
    dispatch(setShowWebLoader(false));
  }, [dispatch]);

  const handleSubmit = async (body) => {
    try {
      dispatch(setShowWebLoader(true));

      const resp = await handleLoginApi(body).unwrap();
      
      if (resp?.data?.token != "") {
        const accessToken = resp.data.token;
        // start user centric states
        dispatch(setToken(accessToken));
        dispatch(setUserId(resp.data.user.id));
        dispatch(setUser(resp.data.user));
        // dispatch(setUserProfileImage(resp.data.user.profile_image));
        // dispatch(setUserType(resp.data.user.account_type));
        // dispatch(setIsBranchFilterActive(resp.data.user.shop_full_access == 1 ? false : true));
        // end user centric states

        dispatch(setMenuModule("mini-1"));
        // const countries = await triggerGetCountries().unwrap();
        // dispatch(setCountries(countries));
        // const generalStatuses = await triggerGetGeneralStatuses().unwrap();
        // dispatch(setGeneralStatuses(generalStatuses));
        // const branchStatuses = await triggerGetBranchStatuses().unwrap();
        // dispatch(setBranchStatuses(branchStatuses));
        // const staffStatuses = await triggerGetStaffStatuses().unwrap();
        // dispatch(setStaffStatuses(staffStatuses));
        // const userStatuses = await triggerGetUserStatuses().unwrap();
        // dispatch(setUserStatuses(userStatuses));
        // const shopStatuses = await triggerGetShopStatuses().unwrap();
        // dispatch(setShopStatuses(shopStatuses));
        // const branchTypes = await triggerGetBranchTypes().unwrap();
        // dispatch(setBranchTypes(branchTypes));
        // const shopInfo = await triggerGetShopInfo().unwrap();
        // dispatch(setShopInfo(shopInfo.data));
        // dispatch(setShopLogo(shopInfo.data.shop_logo));
        // const supplierInvoiceTypes =
        //   await triggerGetSupplierInvoiceTypes().unwrap();
        // dispatch(setSupplierInvoiceTypes(supplierInvoiceTypes));
        // const supplierInvoiceStatuses =
        //   await triggerGetSupplierInvoiceStatuses().unwrap();
        // dispatch(setSupplierInvoiceStatuses(supplierInvoiceStatuses));
        // const purchaseInvoiceTypes =
        //   await triggerGetPurchaseInvoiceTypes().unwrap();
        // dispatch(setPurchaseInvoiceTypes(purchaseInvoiceTypes));
        // const purchaseInvoiceStatuses =
        //   await triggerGetPurchaseInvoiceStatuses().unwrap();
        // dispatch(setPurchaseInvoiceStatuses(purchaseInvoiceStatuses));
        // const quotationStatuses = await triggerGetQuotationStatuses().unwrap();
        // dispatch(setQuotationStatuses(quotationStatuses));
        // const saleStatuses = await triggerGetSaleStatuses().unwrap();
        // dispatch(setSaleStatuses(saleStatuses));
        // const paymentStatuses = await triggerGetPaymentStatuses().unwrap();
        // dispatch(setPaymentStatuses(paymentStatuses));
        // const paymentMethod = await triggerGetPaymentMethods().unwrap();
        // dispatch(setPaymentMethod(paymentMethod));
        // const paymentTypes = await triggerGetPaymentTypes().unwrap();
        // dispatch(setPaymentTypes(paymentTypes));
        // const userType = await triggerGetUserType().unwrap();
        // dispatch(setUserTypes(userType));
        // const stockTransferStatuses =
        //   await triggerGetStockTransferStatuses().unwrap();
        // dispatch(setStockTransferStatuses(stockTransferStatuses));
        // dispatch(setInventorySourceList());
        // dispatch(setInventoryHistorySourceList());
        // const saleReturnTypes = await triggerGetSaleReturnTypes().unwrap();
        // dispatch(setSaleReturnTypes(saleReturnTypes));
        // const saleReturnStatuses =
        //   await triggerGetSaleReturnStatuses().unwrap();
        // dispatch(setSaleReturnStatus(saleReturnStatuses));
        // const warrantyStatuses = await triggerGetwarrantyStatuses().unwrap();
        // dispatch(setWarrantyStatus(warrantyStatuses));
        // const supplierTypes = await triggerGetSupplierTypes().unwrap();
        // dispatch(setSupplierTypes(supplierTypes));
        // const statusTransitionFlow =
        //   await triggerGetSupplierStatusTransitionFlow().unwrap();
        // dispatch(setSupplierStatusTransitionFlow(statusTransitionFlow));
        // const inventoryTransferStatusTransitionFlow =
        //   await triggerGetInventoryTransferStatusTransitionFlow().unwrap();
        // dispatch(
        //   setInventoryTransferStatusTransitionFlow(
        //     inventoryTransferStatusTransitionFlow
        //   )
        // );
        // const quotationStatusTransitionFlow =
        //   await triggerGetQuotationStatusTransitionFlow().unwrap();
        // dispatch(
        //   setQuotationStatusTransitionFlow(
        //     quotationStatusTransitionFlow
        //   )
        // );
        // const shopSettings = await triggerGetShopSettings().unwrap();
        // dispatch(setShopSettings(shopSettings?.data));
        // navigate("/dashboard"); // Redirect to the desired page
        dispatch(setShowWebLoader(false));
      }
    } catch (error) {
      handleApiErrors(error);
    } finally {
      dispatch(setShowWebLoader(false));
    }
  };
  return (
    <>
      <div className="position-relative overflow-hidden radial-gradient min-vh-100 w-100">
        <div className="position-relative z-index-5">
          <div className="row gx-0">
            <div className="col-lg-6 col-xl-5 col-xxl-4">
              <div className="min-vh-100 bg-body row justify-content-center align-items-center p-5">
                <div className="col-12 auth-card">
                  <a href="#" className="text-nowrap logo-img d-block w-100">
                    <img
                      src="/assets/images/logos/logo.png"
                      className="dark-logo"
                      alt="Logo-Dark"
                    />
                  </a>
                  <h2 className="mb-2 mt-4 fs-7 fw-bolder">Sign In</h2>
                  <p className="mb-9">Lets get you signed in</p>
                  <Formik
                    initialValues={initValues}
                    validationSchema={validation}
                    onSubmit={handleSubmit}
                  >
                    <Form
                      name="login-form"
                      className="needs-validation"
                      autoComplete="off"
                    >
                      <div className="mb-3">
                        <label
                          htmlFor="exampleInputEmail1"
                          className="form-label"
                        >
                          Email Address
                        </label>

                        <FormikField
                          name="email"
                          type="text"
                          className="form-control"
                          id="email"
                          placeholder="Enter your email *"
                          aria-describedby="emailHelp"
                          autoComplete="off"
                        />
                      </div>
                      <div className="mb-4">
                        <label
                          htmlFor="exampleInputPassword1"
                          className="form-label"
                        >
                          Password
                        </label>
                        <FormikField
                          name="password"
                          type="password"
                          className="form-control"
                          id="password"
                          placeholder="Enter your password *"
                          autoComplete="off"
                        />
                      </div>
                      <div className="d-sm-flex align-items-center justify-content-between mb-4">
                        <div className="form-check">
                          <input
                            className="form-check-input primary"
                            type="checkbox"
                            value=""
                            id="flexCheckChecked"
                          />
                          <label
                            className="form-check-label text-dark"
                            htmlFor="flexCheckChecked"
                          >
                            Remeber this Device
                          </label>
                        </div>
                        <a className="text-primary fw-medium" href="#">
                          Forgot Password ?
                        </a>
                      </div>
                      <button
                        id="pos-top-right"
                        className="btn btn-primary w-100 py-8 mb-4 rounded-1"
                        type="submit"
                      >
                        Sign In
                      </button>
                    </Form>
                  </Formik>
                </div>
              </div>
            </div>

            <div className="col-lg-6 col-xl-7 col-xxl-8 position-relative overflow-hidden bg-dark d-none d-lg-block">
              <div className="circle-top"></div>
              <div>
                <img
                  src="/assets/images/logos/favicon.png"
                  className="circle-bottom"
                  alt="Logo-Dark"
                />
              </div>
              <div className="d-lg-flex align-items-center z-index-5 position-relative h-n80">
                <div className="row justify-content-center w-100">
                  <div className="col-lg-6">
                    <h2 className="text-white fs-10 mb-3 lh-sm">
                      Welcome To
                      <br />
                     Alsharq Technology
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
