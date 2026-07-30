import { Modal } from "react-bootstrap";
import { useGetUserProfileQuery } from "../../../feature/api/userProfileDataApiSlice";
import { useEffect, useMemo } from "react";
import Fancybox from "../../../components/custom/use_fancy_box";
import { Link } from "react-router-dom";
import UseBootstrapTooltips from "../../../components/custom/use_bootstrap_tooltips";
import { setShowWebLoader } from "../../../feature/slice/commonSlice";
import { useDispatch } from "react-redux";

const ViewUserModal = ({ user, onClose }) => {
  const dispatch = useDispatch();
  const userId = parseInt(user);

  const { data: singleUser, isLoading: isUserLoading } = useGetUserProfileQuery({
    user_id: userId,
  });

  const userData = useMemo(() => {
    return singleUser?.data || null;
  }, [singleUser]);

  useEffect(() => {
    dispatch(setShowWebLoader(isUserLoading));
  }, [isUserLoading, dispatch]);

  if (!userData) {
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
            Unable to load user data. Please try again later.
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
        <Modal.Header
          closeButton
        >
          <Modal.Title>Modified By User Information</Modal.Title>
          <span
            className="badge ms-1"
            style={{ backgroundColor: userData?.status_colour }}
          >
            {userData.status_name}
          </span>
        </Modal.Header>
        <Modal.Body>
          <div className="row">
            <div className="col-lg-12 col-md-12 col-sm-12">
              <div className="p-2">
                <div className="body pt-6">
                  {userData?.profile_image && (
                    <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                      <div>
                        <span className="text-muted fw-medium">
                          Profile Image
                        </span>
                      </div>
                      <div className="text-end">
                        <h6 className="fw-bolder mb-1 lh-base">
                          <Link
                            // target="_blank"
                            className=""
                            style={{ cursor: "pointer" }}
                            to={`${userData?.profile_image}`}
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            data-bs-title="Click To Open In Image Viewer"
                          >
                            <Fancybox options={{ infinite: false }}>
                              <img
                                src={userData?.profile_image}
                                alt="user image"
                                className="img-fluid rounded-circle"
                                width="120"
                                height="120"
                                data-fancybox="gallery"
                              />
                            </Fancybox>
                          </Link>
                        </h6>
                      </div>
                    </div>
                  )}
                  {userData?.role_id !== 1 && (
                    <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                      <div>
                        <span className="text-muted fw-medium">Branch</span>
                      </div>
                      <div className="text-end">
                        <h6 className="fw-bolder mb-1 lh-base">
                          {userData?.branch_name}
                        </h6>
                      </div>
                    </div>
                  )}
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Role</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {userData?.role_name}
                      </h6>
                    </div>
                  </div>
                  {userData?.role_id !== 1 && (
                    <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                      <div>
                        <span className="text-muted fw-medium">Staff Role</span>
                      </div>
                      <div className="text-end">
                        <h6 className="fw-bolder mb-1 lh-base">
                          {userData?.staff_role_name}
                        </h6>
                      </div>
                    </div>
                  )}
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Name</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {userData?.name}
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
                        {userData?.email}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Phone</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {userData?.phone_code}
                        {userData?.phone}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">
                        National ID Number
                      </span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {userData?.qid}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pb-6 mb-4 border-bottom">
                    <div>
                      <span className="text-muted fw-medium">Address</span>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bolder mb-1 lh-base">
                        {userData?.address}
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

export default ViewUserModal;