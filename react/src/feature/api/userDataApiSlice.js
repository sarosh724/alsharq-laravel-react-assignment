import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const usersDataApiSlice = createApi({
  reducerPath: "usersDataApiSlice",
  baseQuery,
  tagTypes: ["usersData", "singleUserData"],
  endpoints: (builder) => ({
    // GET /users?search=&role_id=&per_page=&page= -> paginated list
    getUsers: builder.query({
      query: (params) => ({
        url: `users`,
        method: "GET",
        params,
      }),
      providesTags: ["usersData"],
    }),

    // GET /users/{id}
    getSingleUser: builder.query({
      query: (id) => ({
        url: `users/${id}`,
        method: "GET",
      }),
      providesTags: ["singleUserData"],
    }),

    // POST /users -> create
    createUser: builder.mutation({
      query: (body) => ({
        url: `users`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["usersData"],
    }),

    // PUT /users/{id} -> update
    editUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `users/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["usersData", "singleUserData"],
    }),

    // DELETE /users/{id}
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