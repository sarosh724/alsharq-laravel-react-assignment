import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const AuthRoute = ({ children }) => {
  const token = useSelector((state) => state.authState.token); // Adjust based on your Redux store structure
  if (token) {
    return (
      <>
        <Navigate to="/dashboard" />
      </>
    );
  }
  return children;
};

export default AuthRoute;
