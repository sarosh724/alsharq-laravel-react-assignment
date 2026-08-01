import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const rolesDataApiSlice = createApi({
  reducerPath: "rolesDataApiSlice",
  baseQuery,
  tagTypes: ["rolesData", "singleRoleData"],
  endpoints: (builder) => ({
    getRoles: builder.query({
      query: (params) => ({
        url: `roles`,
        method: "GET",
        params,
      }),
      providesTags: ["rolesData"],
    }),
    getSingleRole: builder.query({
      query: (id) => ({
        url: `roles/${id}`,
        method: "GET",
      }),
      providesTags: ["singleRoleData"],
    }),
    createRole: builder.mutation({
      query: (body) => ({
        url: `roles`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["rolesData"],
    }),
    editRole: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `roles/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["rolesData", "singleRoleData"],
    }),
    deleteRole: builder.mutation({
      query: (id) => ({
        url: `roles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["rolesData"],
    }),
    assignRolePermissions: builder.mutation({
      query: ({ id, permission_ids }) => ({
        url: `roles/${id}/permissions`,
        method: "POST",
        body: { permission_ids },
      }),
      invalidatesTags: ["rolesData", "singleRoleData"],
    }),
  }),
});

export const {
  useGetRolesQuery,
  useGetSingleRoleQuery,
  useCreateRoleMutation,
  useEditRoleMutation,
  useDeleteRoleMutation,
  useAssignRolePermissionsMutation,
} = rolesDataApiSlice;