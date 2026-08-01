import { useState, useEffect } from "react";
import Breadcrumb from "../../components/breadcrumb";
import { useSelector } from "react-redux";

export default function Dashboard() {
  const activePage = " Dashboard";
  const linkHref = "/dashboard";
  const user = useSelector((state) => state.authState.user);


  /* **************** End Chat Summety  *************** */
  return (
    <>
      <div className="container-fluid  mw-100">
        <Breadcrumb activePage={activePage} linkHref={linkHref} />
        <div className="row">
          <div>
              <div className="card">
                <div className="card-body">
                  <div className="d-flex ">
                    Hi {user.name}, Welcome to alsharq technology CMS
                  </div>
                </div>
              </div>

          </div>
        </div>
      </div>
    </>
  );
}
