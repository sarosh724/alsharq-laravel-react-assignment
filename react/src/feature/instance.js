import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import baseUrl from "./base_url";
import { setToken, setUserId, setUserType } from "./slice/authSlice";
import { handleApiErrors } from "../hooks/handleApiErrors";

export const baseQueryWithInterceptor = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const state = getState();
      const token = state?.authState?.token;
      headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  });

  const result = await baseQuery(args, api, extraOptions);

  if (result?.error && result?.error?.status === 307) {
    handleApiErrors(result?.error);
    window.location.href = "/account";
  } else if (result?.error && result?.error?.status === 401) {
    api.dispatch(setToken(null));
    api.dispatch(setUserId(null));
    api.dispatch(setUserType(""));
    return {
      error: {
        status: 401,
        message: "Unauthorized. Please log in again.",
      },
    };
  }

  return result;
};