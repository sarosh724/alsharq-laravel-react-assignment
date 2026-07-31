import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const menusDataApiSlice = createApi({
  reducerPath: "menusDataApiSlice",
  baseQuery,
  tagTypes: ["menusData"],
  endpoints: (builder) => ({
    // GET /menus -> nested tree (top-level with children)
    getMenus: builder.query({
      query: () => ({
        url: `menus`,
        method: "GET",
      }),
      providesTags: ["menusData"],
    }),

    // POST /menus -> create
    createMenu: builder.mutation({
      query: (body) => ({
        url: `menus`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["menusData"],
    }),

    // PUT /menus/{id} -> update
    editMenu: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `menus/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["menusData"],
    }),

    // DELETE /menus/{id}
    deleteMenu: builder.mutation({
      query: (id) => ({
        url: `menus/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["menusData"],
    }),

    // POST /menus/reorder -> bulk reorder/re-parent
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