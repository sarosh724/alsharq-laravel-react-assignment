import { toast } from "react-toastify";

// utils/errorHandler.js
export const handleApiErrors = (error) => {
  // Network / no response
  if (!error) {
    toast.error("Network error. Please try again later.", {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
    return;
  }

  if (error?.status === 422) {
    const message = error.data?.message || "Validation failed";
    toast.error(message, {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
    return;
  }

  if ([400, 401, 403, 404, 500].includes(error?.status)) {
    const message = error.data?.message || "Something went wrong";
    toast.error(message, {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  }
};