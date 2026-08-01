import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const menusDataApiSlice = createApi({
  reducerPath: "menusDataApiSlice",
  baseQuery,
  tagTypes: ["menusData"],
  endpoints: (builder) => ({
    getMenus: builder.query({
      query: () => ({
        url: `menus`,
        method: "GET",
      }),
      providesTags: ["menusData"],
    }),
    createMenu: builder.mutation({
      query: (body) => ({
        url: `menus`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["menusData"],
    }),
    editMenu: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `menus/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["menusData"],
    }),
    deleteMenu: builder.mutation({
      query: (id) => ({
        url: `menus/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["menusData"],
    }),
    reorderMenus: builder.mutation({
      query: (items) => ({
        url: `menus/reorder`,
        method: "POST",
        body: { items },
      }),
      invalidatesTags: ["menusData"],
    }),
  }),
});

export const {
  useGetMenusQuery,
  useCreateMenuMutation,
  useEditMenuMutation,
  useDeleteMenuMutation,
  useReorderMenusMutation,
} = menusDataApiSlice;