
import { useSelector } from "react-redux";

export default function WebLoader() {
  const showWebLoader = useSelector((state) => state.commonState.showWebLoader);
  return (
    <>
      <div className={`preloader loaded ${showWebLoader ? "" : "d-none"}`}>
        <div className="lds-ellipsis">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </>
  );
}