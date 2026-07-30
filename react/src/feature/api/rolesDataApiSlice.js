import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const rolesDataApiSlice = createApi({
  reducerPath: "rolesDataApiSlice",
  baseQuery,
  tagTypes: ["rolesData", "singleRoleData"],
  endpoints: (builder) => ({
    // GET /roles?search=&per_page= -> paginated list
    getRoles: builder.query({
      query: (params) => ({
        url: `roles`,
        method: "GET",
        params,
      }),
      providesTags: ["rolesData"],
    }),

    // GET /roles/{id} -> single role with permissions
    getSingleRole: builder.query({
      query: (id) => ({
        url: `roles/${id}`,
        method: "GET",
      }),
      providesTags: ["singleRoleData"],
    }),

    // POST /roles -> create
    createRole: builder.mutation({
      query: (body) => ({
        url: `roles`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["rolesData"],
    }),

    // PUT /roles/{id} -> update
    editRole: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `roles/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["rolesData", "singleRoleData"],
    }),

    // DELETE /roles/{id} -> delete
    deleteRole: builder.mutation({
      query: (id) => ({
        url: `roles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["rolesData"],
    }),

    // POST /roles/{id}/permissions -> assign/sync permissions to a role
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