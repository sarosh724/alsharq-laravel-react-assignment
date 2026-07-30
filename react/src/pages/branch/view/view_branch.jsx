import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Breadcrumb from "../../../components/breadcrumb";
import { useEffect, useState } from "react";
import StaffList from "../../staffs/staff_list";
import UseBootstrapTooltips from "../../../components/custom/use_bootstrap_tooltips";
import EditBranch from "../edit/edit_branch";
import Sales from "../../sales/order/sale_orders";
import SalesPaymentReport from "../../reports/sales/sales_payment_report/sales_payment_report";
import ReturnOrders from "../../sales/order/return/return_orders";
import SupplierInvoice from "../../invoice/supplier_invoice/supplier_invoice";
import PurchaseInvoice from "../../invoice/purchase_invoice/purchase_invoice";
import ProcurementPaymentReport from "../../reports/procurement/procurement_payment_report";
import Inventory from "../../inventory/inventory";
import ProductDetailTransactionHistory from "../../products/product_details/product_detail_transaction_history/product_detail_transaction_history";
import StockAdjustment from "../../inventory/stock_adjustment/stock_adjustment";
import DamageStock from "../../inventory/damage_stock/damage_stock";
import WalletPaymentReport from "../../reports/wallet/wallet_payment_report";
import OtherExpensePaymentReport from "../../reports/other_expense/other_expense_payment_report";

const ViewBranch = () => {
  const activePage = "Branches Master";
  const linkHref = "/dashboard";
  const { id } = useParams();
  const branchId = parseInt(id);
  const navigate = useNavigate();

  /* **************** Tab Management ******************* */

  const [searchParams, setSearchParams] = useSearchParams();

  const allowedTabs = [
    "branch-details",
    "branch-employees-list",
    "branch-sales",
    "branch-sales-payment",
    "branch-sales-return",
    "branch-supplier-invoice",
    "branch-purchase-invoice",
    "branch-procurement-payment",
    "branch-inventory",
    "branch-item-transaction",
    "branch-stock-adjustment",
    "branch-stock-damage",
    "branch-wallet-payments",
    "branch-other-expense-payments",
  ];
  const defaultTab = "branch-details";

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

  return (
    <>
      <div className="container-fluid ">
        <Breadcrumb activePage={activePage} linkHref={linkHref} />
        <div className="card">
          <div className="px-4 py-3 border-bottom">
            <div className="d-sm-flex align-items-center justify-space-between">
              <nav aria-label="breadcrumb" className="ms-auto">
                <ol className="breadcrumb">
                  <li className="breadcrumb-item" aria-current="page">
                    <Link
                      onClick={() => navigate(-1)}
                      type="button"
                      className="btn btn-outline-primary"
                    >
                      <i className="ti ti-arrow-left me-1"></i>
                      Back
                    </Link>
                  </li>
                </ol>
              </nav>
            </div>
          </div>
          <div className="card-body">
            <div className="tab-content" id="pills-tabContent">
              <div
                className="tab-pane fade show active"
                id="pills-account"
                role="tabpanel"
                aria-labelledby="pills-account-tab"
                tabIndex="0"
              ></div>
              <ul
                className="nav nav-pills user-profile-tab"
                id="pills-tab"
                role="tablist"
              >
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-details" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-details")}
                  >
                    <i className="ti ti-building me-2 fs-6"></i>
                    <span className="d-none d-md-block">Branch Details</span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-employees-list" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-employees-list")}
                  >
                    <i className="ti ti-users me-2 fs-6"></i>
                    <span className="d-none d-md-block">Branch Employees</span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-sales" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-sales")}
                  >
                    <i className="ti ti-shopping-cart me-2 fs-6"></i>
                    <span className="d-none d-md-block">Branch Sales</span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-sales-payment" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-sales-payment")}
                  >
                    <i className="ti ti-wallet me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Sales Payments
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-sales-return" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-sales-return")}
                  >
                    <i className="ti ti-arrow-left me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Sales Return
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-supplier-invoice" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-supplier-invoice")}
                  >
                    <i className="ti ti-file me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Supplier Invoice
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-purchase-invoice" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-purchase-invoice")}
                  >
                    <i className="ti ti-file me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Purchase Invoice
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-procurement-payment" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-procurement-payment")}
                  >
                    <i className="ti ti-wallet me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Procurement Payments
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-inventory" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-inventory")}
                  >
                    <i className="ti ti-archive me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Inventory Batches
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-item-transaction" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-item-transaction")}
                  >
                    <i className="ti ti-arrows-horizontal me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Item Transactions
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-stock-adjustment" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-stock-adjustment")}
                  >
                    <i className="ti ti-plus me-2 fs-6"></i>
                    <i className="ti ti-minus me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Stock Adjustments
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-stock-damage" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-stock-damage")}
                  >
                    <i className="ti ti-minus me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Stock Damage
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-wallet-payments" ? "active" : ""
                    }`}
                    type="button"
                    onClick={() => handleTabClick("branch-wallet-payments")}
                  >
                    <i className="ti ti-wallet me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Wallet Payments
                    </span>
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link position-relative rounded-0 d-sm-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${
                      activeTab === "branch-other-expense-payments"
                        ? "active"
                        : ""
                    }`}
                    type="button"
                    onClick={() =>
                      handleTabClick("branch-other-expense-payments")
                    }
                  >
                    <i className="ti ti-wallet me-2 fs-6"></i>
                    <span className="d-none d-md-block">
                      Branch Other Expense Payments
                    </span>
                  </button>
                </li>
              </ul>
              <div className="card-body">
                <div className="tab-content" id="pills-tabContent">
                  {/* Start Branch Details Tab */}
                  {activeTab === "branch-details" && (
                    <div
                      className="tab-pane fade show active"
                      id="pills-account"
                      role="tabpanel"
                      aria-labelledby="pills-account-tab"
                      tabIndex="0"
                    >
                      <EditBranch branchId={branchId} />
                    </div>
                  )}
                  {/* End Branch Details Tab */}
                  {/* Start Branch Employees Tab */}
                  {activeTab === "branch-employees-list" && (
                    <div
                      className="tab-pane fade show active"
                      id="pills-notes"
                      role="tabpanel"
                      aria-labelledby="pills-notes-tab"
                      tabIndex="0"
                    >
                      <StaffList
                        renderTable={true}
                        branchId={branchId}
                        filters={["driver-status", "status"]}
                      />
                    </div>
                  )}
                  {/* End Branch Employees Tab */}
                  {/* start branch sales */}
                  {activeTab === "branch-sales" && (
                    <Sales
                      title={"Branch Sales"}
                      linkHref={"/dashboard"}
                      filters={[
                        "delivery_staff",
                        "order_status",
                        "date",
                        "next_payment_date",
                        "next_payment_date_status",
                      ]}
                      filterValues={{
                        branch: branchId,
                      }}
                      renderInTab={true}
                    />
                  )}
                  {/* end branch sales */}
                  {/* start sales payment */}
                  {activeTab === "branch-sales-payment" && (
                    <SalesPaymentReport
                      renderInTab={true}
                      filters={[
                        "customer",
                        "transaction_type",
                        "payment_type",
                        "payment_sub_type",
                        "payment_method",
                        "from_date",
                        "to_date",
                      ]}
                      filterValues={{
                        branch: branchId,
                      }}
                    ></SalesPaymentReport>
                  )}
                  {/* end sales payment */}
                  {/* start branch return sales */}
                  {activeTab === "branch-sales-return" && (
                    <ReturnOrders
                      renderInTab={true}
                      filters={[
                        "customer",
                        "date",
                        "delivery_staff_type",
                        "payment_status",
                        "order_status",
                        "return_type",
                        "date",
                      ]}
                      filterValues={{ branch: branchId }}
                    ></ReturnOrders>
                  )}
                  {/* end branch return sales */}
                  {/* start branch supplier invoice */}
                  {activeTab === "branch-supplier-invoice" && (
                    <SupplierInvoice
                      title="Branch Supplier Invoice"
                      renderTable={true}
                      filterValues={{ branch: branchId }}
                      filters={[
                        "supplier",
                        "invoice-status",
                        "purchase-invoice",
                        "date",
                      ]}
                    ></SupplierInvoice>
                  )}
                  {/* end branch supplier invoice */}
                  {/* start branch purchase invoice */}
                  {activeTab === "branch-purchase-invoice" && (
                    <PurchaseInvoice
                      title="Branch Purchase Invoice"
                      renderTable={true}
                      filterValues={{ branch: branchId }}
                      filters={[
                        "supplier",
                        "invoice-status",
                        "supplier-invoice",
                        "date",
                      ]}
                    ></PurchaseInvoice>
                  )}
                  {/* end branch purchase invoice */}
                  {/* start branch procurement payments */}
                  {activeTab === "branch-procurement-payment" && (
                    <ProcurementPaymentReport
                      renderInTab={true}
                      filterValues={{ branch: branchId }}
                      filters={[
                        "supplier",
                        "transaction_type",
                        "payment_type",
                        "payment_sub_type",
                        "payment_method",
                        "from_date",
                        "to_date",
                      ]}
                    ></ProcurementPaymentReport>
                  )}
                  {/* end branch procurement payments */}
                  {/* start branch inventory */}
                  {activeTab === "branch-inventory" && (
                    <Inventory
                      title="Branch Inventory Batches"
                      filtersValue={{
                        branch_id: branchId,
                      }}
                      renderInTab={true}
                      filters={[
                        "stock-status",
                        "status",
                        "manufacturing-date",
                        "expiry-date",
                      ]}
                    />
                  )}
                  {/* end branch inventory */}
                  {/* start branch item transaction */}
                  {activeTab === "branch-item-transaction" && (
                    <ProductDetailTransactionHistory
                      title="Branch Item Transaction History"
                      filterValues={{
                        branch: branchId,
                      }}
                      filters={["created_from"]}
                      renderInTab={true}
                    />
                  )}
                  {/* end branch item transaction */}
                  {/* start branch stock adjustment */}
                  {activeTab === "branch-stock-adjustment" && (
                    <StockAdjustment
                      filterValues={{
                        branch_id: branchId,
                      }}
                      filters={""}
                      showFilters={true}
                      renderInTab={true}
                    />
                  )}
                  {/* end branch stock adjustment */}
                  {/* start branch stock damage */}
                  {activeTab === "branch-stock-damage" && (
                    <DamageStock
                      renderInTab={true}
                      showFilters={true}
                      filterValues={{
                        branch_id: branchId,
                      }}
                      filters={["customer", "employee"]}
                      canCreate={true}
                    />
                  )}
                  {/* end branch stock damage */}
                  {/* start branch wallet payments */}
                  {activeTab === "branch-wallet-payments" && (
                    <WalletPaymentReport
                      renderInTab={true}
                      filterValues={{ branch: branchId }}
                      title="Branch Wallet Payments"
                      filters={[
                        "customer",
                        "transaction_type",
                        "payment_type",
                        "payment_sub_type",
                        "payment_method",
                        "from_date",
                        "to_date",
                      ]}
                    ></WalletPaymentReport>
                  )}
                  {/* end branch wallet payments */}
                  {/* start branch other expense payments */}
                  {activeTab === "branch-other-expense-payments" && (
                    <OtherExpensePaymentReport
                      renderInTab={true}
                      filterValues={{ branch: branchId }}
                      title="Branch Other Expense"
                      filters={[
                        "transaction_type",
                        "payment_type",
                        "payment_sub_type",
                        "payment_method",
                        "from_date",
                        "to_date",
                      ]}
                    ></OtherExpensePaymentReport>
                  )}
                  {/* end branch other expense paymetns */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <UseBootstrapTooltips reinitialize={true} />
    </>
  );
};

export default ViewBranch;
