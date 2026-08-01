import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const permissionsDataApiSlice = createApi({
  reducerPath: "permissionsDataApiSlice",
  baseQuery,
  tagTypes: ["permissionsData"],
  endpoints: (builder) => ({
    getPermissions: builder.query({
      query: (params) => ({
        url: `permissions`,
        method: "GET",
        params,
      }),
      providesTags: ["permissionsData"],
    }),
    getAllPermissions: builder.query({
      query: () => ({
        url: `permissions`,
        method: "GET",
        params: { per_page: 15 },
      }),
      providesTags: ["permissionsData"],
    }),
    createPermission: builder.mutation({
      query: (body) => ({
        url: `permissions`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["permissionsData"],
    }),
    editPermission: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `permissions/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["permissionsData"],
    }),
    deletePermission: builder.mutation({
      query: (id) => ({
        url: `permissions/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["permissionsData"],
    }),
  }),
});

export const {
  useGetPermissionsQuery,
  useGetAllPermissionsQuery,
  useCreatePermissionMutation,
  useEditPermissionMutation,
  useDeletePermissionMutation,
} = permissionsDataApiSlice;