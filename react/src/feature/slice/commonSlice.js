import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  countries: [],
  inventorySourceList: [],
  inventoryHistorySourceList: [],
};

const commonSlice = createSlice({
  name: "commonState",
  initialState,
  reducers: {
    setCountries(state, action) {
      state.countries = action?.payload || [];
    },
    clearCountries(state) {
      state.countries = [];
    },
    setGeneralStatuses(state, action) {
      state.generalStatus = action?.payload || [];
    },
    clearGeneralStatuses(state) {
      state.generalStatus = [];
    },
    setUserStatuses(state, action) {
      state.userStatus = action?.payload || [];
    },
    clearUserStatuses(state) {
      state.userStatus = [];
    },
    setStaffStatuses(state, action) {
      state.staffStatus = action?.payload || [];
    },
    clearStaffStatuses(state) {
      state.staffStatus = [];
    },
    setShopStatuses(state, action) {
      state.shopStatus = action?.payload || [];
    },
    clearShopStatuses(state) {
      state.shopStatus = [];
    },
    setBranchStatuses(state, action) {
      state.branchStatus = action?.payload || [];
    },
    clearBranchStatuses(state) {
      state.branchStatus = [];
    },
    setBranchTypes(state, action) {
      state.branchTypes = action?.payload || [];
    },
    clearBranchTypes(state) {
      state.branchTypes = [];
    },
    setSupplierInvoiceTypes(state, action) {
      state.supplierInvoiceTypes = action?.payload || [];
    },
    clearSupplierInvoiceTypes(state) {
      state.supplierInvoiceTypes = [];
    },
    setSupplierInvoiceStatuses(state, action) {
      state.supplierInvoiceStatus = action?.payload || [];
    },
    clearSupplierInvoiceStatuses(state) {
      state.supplierInvoiceStatus = [];
    },
    setPurchaseInvoiceTypes(state, action) {
      state.purchaseInvoiceTypes = action?.payload || [];
    },
    clearPurchaseInvoiceTypes(state) {
      state.purchaseInvoiceTypes = [];
    },
    setPurchaseInvoiceStatuses(state, action) {
      state.purchaseInvoiceStatus = action?.payload || [];
    },
    clearPurchaseInvoiceStatuses(state) {
      state.purchaseInvoiceStatus = [];
    },
    setQuotationStatuses(state, action) {
      state.quotationStatus = action?.payload || [];
    },
    clearQuotationStatuses(state) {
      state.quotationStatus = [];
    },
    setSaleStatuses(state, action) {
      state.saleStatus = action?.payload || [];
    },
    clearSaleStatuses(state) {
      state.saleStatus = [];
    },
    setPaymentStatuses(state, action) {
      state.paymentStatus = action?.payload || [];
    },
    clearPaymentStatuses(state) {
      state.paymentStatus = [];
    },
    setPaymentMethod(state, action) {
      state.paymentMethod = action?.payload || [];
    },
    clearPaymentMethod(state, action) {
      state.paymentMethod = action?.payload || [];
    },
    setPaymentTypes(state, action) {
      state.paymentTypes = action?.payload || [];
    },
    clearPaymentTypes(state, action) {
      state.paymentTypes = action?.payload || [];
    },
    setUserTypes(state, action) {
      state.userTypes = action?.payload || [];
    },
    clearUserTypes(state, action) {
      state.userTypes = action?.payload || [];
    },
    setSaleReturnTypes(state, action) {
      state.saleReturnTypes = action?.payload || [];
    },
    clearSaleReturnTypes(state, action) {
      state.saleReturnTypes = action?.payload || [];
    },
    setSaleReturnStatus(state, action) {
      state.saleReturnStatus = action?.payload || [];
    },
    clearSaleReturnStatus(state, action) {
      state.saleReturnStatus = action?.payload || [];
    },
    setWarrantyStatus(state, action) {
      state.warrantyStatus = action?.payload || [];
    },
    clearWarrantyStatus(state, action) {
      state.warrantyStatus = action?.payload || [];
    },
    setInventorySourceList(state, action) {
      state.inventorySourceList = action?.payload || [
        { value: 1, label: "Direct Entry" },
        { value: 2, label: "Purchase" },
        { value: 3, label: "Transfer" },
      ];
    },
    setInventoryHistorySourceList(state, action) {
      state.inventoryHistorySourceList = action?.payload || [
        { value: 1, label: "Direct Entry" },
        { value: 2, label: "Purchase" },
        { value: 3, label: "Transfer" },
        { value: 4, label: "Sales" },
        { value: 5, label: "Return" },
        { value: 6, label: "Adjust Stock" },
        { value: 7, label: "Damage Stock" },
        { value: 8, label: "Transfer Reversal" },
      ];
    },
    setStockTransferStatuses(state, action) {
      state.stockTransferStatus = action?.payload || [];
    },
    clearStoclTransferStatuses(state) {
      state.stockTransferStatus = [];
    },
    setSupplierTypes(state, action) {
      state.supplierTypes = action?.payload || [];
    },
    clearSupplierTypes(state, action) {
      state.supplierTypes = action?.payload || [];
    },
    setSupplierStatusTransitionFlow(state, action) {
      state.supplierStatusTransitionFlow = action?.payload || [];
    },
    clearSupplierStatusTransitionFlow(state, action) {
      state.supplierStatusTransitionFlow = action?.payload || [];
    },
    setInventoryTransferStatusTransitionFlow(state, action) {
      state.inventoryTransferStatusTransitionFlow = action?.payload || [];
    },
    clearInventoryTransferStatusTransitionFlow(state, action) {
      state.inventoryTransferStatusTransitionFlow = action?.payload || [];
    },
    setShowWebLoader(state, action) {
      state.showWebLoader = action?.payload || false;
    },
    setShopSettings(state, action) {
      state.shopSettings = action?.payload || [];
    },
    clearShopSettings(state, action) {
      state.shopSettings = action?.payload || [];
    },
    setQuotationStatusTransitionFlow(state, action) {
      state.quotationStatusTransitionFlow = action?.payload || [];
    },
    clearQuotationStatusTransitionFlow(state, action) {
      state.quotationStatusTransitionFlow = action?.payload || [];
    },
  },
});

export const {
  setCountries,
  clearCountries,
  setGeneralStatuses,
  clearGeneralStatuses,
  setBranchStatuses,
  clearBranchStatuses,
  setUserStatuses,
  clearUserStatuses,
  setShopStatuses,
  clearShopStatuses,
  setStaffStatuses,
  clearStaffStatuses,
  setBranchTypes,
  clearBranchTypes,
  setSupplierInvoiceTypes,
  clearSupplierInvoiceTypes,
  setSupplierInvoiceStatuses,
  clearSupplierInvoiceStatuses,
  setPurchaseInvoiceTypes,
  clearPurchaseInvoiceTypes,
  setPurchaseInvoiceStatuses,
  clearPurchaseInvoiceStatuses,
  setQuotationStatuses,
  clearQuotationStatuses,
  setSaleStatuses,
  clearSaleStatuses,
  setPaymentStatuses,
  clearPaymentStatuses,
  setPaymentMethod,
  clearPaymentMethod,
  setPaymentTypes,
  clearPaymentTypes,
  setUserTypes,
  clearUserTypes,
  setInventorySourceList,
  setInventoryHistorySourceList,
  setStockTransferStatuses,
  clearStoclTransferStatuses,
  setSaleReturnTypes,
  clearSaleReturnTypes,
  setSaleReturnStatus,
  clearSaleReturnStatus,
  setWarrantyStatus,
  clearWarrantyStatus,
  setSupplierTypes,
  clearSupplierTypes,
  setSupplierStatusTransitionFlow,
  clearSupplierStatusTransitionFlow,
  setInventoryTransferStatusTransitionFlow,
  clearInventoryTransferStatusTransitionFlow,
  setShowWebLoader,
  setShopSettings,
  clearShopSettings,
  setQuotationStatusTransitionFlow,
  clearQuotationStatusTransitionFlow,
} = commonSlice.actions;
export default commonSlice.reducer;
