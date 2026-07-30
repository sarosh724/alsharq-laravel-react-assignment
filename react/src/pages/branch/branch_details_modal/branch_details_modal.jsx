import { Modal } from "react-bootstrap";
import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import UseBootstrapTooltips from "../../../components/custom/use_bootstrap_tooltips";
// import { useGetSingleShopBranchesQuery } from "../../../feature/api/branchDataApiSlice";
import { useDispatch } from "react-redux";
import { setShowWebLoader } from "../../../feature/slice/commonSlice";

const BranchDetailsModal = ({ branch, onClose }) => {
  const dispatch = useDispatch();
  const branchId = parseInt(branch);

  let { data: singleBranch, isLoading: isBranchLoading } =
    useGetSingleShopBranchesQuery({
      branch_id: branchId,
    });

  const branchData = useMemo(() => {
    return singleBranch?.data || null;
  }, [singleBranch]);

  useEffect(() => {
    dispatch(setShowWebLoader(isBranchLoading));
  }, [isBranchLoading, dispatch]);

  if (!branchData) {
    return (
      <Modal
        show={true}
        onHide={onClose}
        backdrop="false"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
        size="lg"
      >
        <Modal.Header
          closeButton
        >
          <Modal.Title>Error</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="alert alert-danger">
            Unable to load branch data. Please try again later.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    );
  }

  return (
    <>
      <Modal
        show={true}
        onHide={onClose}
        backdrop="false"
        keyboard={false}
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Branch Information</Modal.Title>
          <span
            className="badge ms-1 text-uppercase"
            style={{ backgroundColor: branchData?.status_colour }}
          >
            {branchData.status_name}
          </span>
          <span>
            <Link
              className="ms-1 btn btn-sm btn-outline-primary"
              // target="_blank"
              to={`/viewBranch/${branchData?.id}`}
            >
              click here to view in detail
            </Link>
          </span>
        </Modal.Header>
        <Modal.Body>
          <div className="row">
            <div className="col-lg-12 col-md-12 col-sm-12">
              <div className="p-2">
                <div className="body pt-6">
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Type</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {branchData?.branch_type_name}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Name</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {branchData?.branch_name}
                      </h6>
                      <span className="fs-11 fw-medium text-end">
                        {branchData?.branch_name_ar}
                      </span>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Phone</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {branchData?.branch_ful_phone}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">
                        Alternative Phone
                      </span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {branchData?.alternate_branch_full_phone}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">
                        Email Address
                      </span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {branchData?.branch_email}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Location</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {branchData?.branch_location}
                      </h6>
                      <span className="fs-11 fw-medium text-end">
                        {branchData?.branch_location_ar}
                      </span>
                    </div>
                  </div>
                  <div className="pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Address</span>
                    </div>
                    <div className="mt-2">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {branchData?.branch_address}
                      </h6>
                    </div>
                  </div>
                  <div className="pb-6 mb-4">
                    <div>
                      <span className="text-muted fw-medium">Address In Arabic</span>
                    </div>
                    <div className="text-end mt-2">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {branchData?.branch_address_ar}
                      </h6>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      <UseBootstrapTooltips reinitialize={true} />
    </>
  );
};

export default BranchDetailsModal;
