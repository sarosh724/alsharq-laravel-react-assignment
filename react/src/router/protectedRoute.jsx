import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = ({ children }) => {
  const token = useSelector((state) => state.authState.token); // Adjust based on your Redux store structure
  if (!token) {
    return (
      <>
        <Navigate to="/login" />
      </>
    );
  }
  return children;
};

export default ProtectedRoute;
