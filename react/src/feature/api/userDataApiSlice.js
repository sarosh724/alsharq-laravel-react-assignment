import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const usersDataApiSlice = createApi({
  reducerPath: "usersDataApiSlice",
  baseQuery,
  tagTypes: ["usersData", "singleUserData"],
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: (params) => ({
        url: `users`,
        method: "GET",
        params,
      }),
      providesTags: ["usersData"],
    }),
    getSingleUser: builder.query({
      query: (id) => ({
        url: `users/${id}`,
        method: "GET",
      }),
      providesTags: ["singleUserData"],
    }),
    createUser: builder.mutation({
      query: (body) => ({
        url: `users`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["usersData"],
    }),
    editUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `users/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["usersData", "singleUserData"],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["usersData"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetSingleUserQuery,
  useCreateUserMutation,
  useEditUserMutation,
  useDeleteUserMutation,
} = usersDataApiSlice;