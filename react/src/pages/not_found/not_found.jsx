import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <>
      <div id="main-wrapper">
        <div className="position-relative overflow-hidden min-vh-100 w-100 d-flex align-items-center justify-content-center">
          <div className="d-flex align-items-center justify-content-center w-100">
            <div className="row justify-content-center w-100">
              <div className="col-lg-4">
                <div className="text-center">
                  <img
                    src="../assets/images/backgrounds/errorimg.svg"
                    alt="matdash-img"
                    className="img-fluid"
                    width="500"
                  />
                  <h1 className="fw-semibold mb-7 fs-9">Opps!!!</h1>
                  <h4 className="fw-semibold mb-7">
                    This page you are looking for could not be found.
                  </h4>
                  <a
                    className="btn btn-primary"
                    onClick={() => navigate("/dashboard")}
                    role="button"
                  >
                    Go Back to Home
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
