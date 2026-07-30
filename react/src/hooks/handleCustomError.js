import { toast } from "react-toastify";

// utils/errorHandler.js
export const handleCustomError = (data) => {
  if (data) {
    toast.error(data, {
      position: "top-right",
      autoClose: 3000, // in milliseconds
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  }
};
