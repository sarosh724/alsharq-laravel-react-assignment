import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const permissionsDataApiSlice = createApi({
  reducerPath: "permissionsDataApiSlice",
  baseQuery,
  tagTypes: ["permissionsData"],
  endpoints: (builder) => ({
    // GET /permissions?per_page=100 -> paginated, request a high per_page since
    // there's no dedicated "list all" endpoint on the backend
    getAllPermissions: builder.query({
      query: () => ({
        url: `permissions`,
        method: "GET",
        params: { per_page: 100 },
      }),
      providesTags: ["permissionsData"],
    }),
  }),
});

export const { useGetAllPermissionsQuery } = permissionsDataApiSlice;