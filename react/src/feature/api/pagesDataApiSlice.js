import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

/**
 * Builds a FormData payload from a plain object, skipping undefined/null
 * values and correctly appending File objects.
 */
function toFormData(data) {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    formData.append(key, value);
  });
  return formData;
}

export const pagesDataApiSlice = createApi({
  reducerPath: "pagesDataApiSlice",
  baseQuery,
  tagTypes: ["pagesData", "singlePageData"],
  endpoints: (builder) => ({
    // GET /pages?search=&menu_id=&status=&per_page=&page=
    getPages: builder.query({
      query: (params) => ({
        url: `pages`,
        method: "GET",
        params,
      }),
      providesTags: ["pagesData"],
    }),

    // GET /pages/{id}
    getSinglePage: builder.query({
      query: (id) => ({
        url: `pages/${id}`,
        method: "GET",
      }),
      providesTags: ["singlePageData"],
    }),

    // POST /pages (multipart - cover_image)
    createPage: builder.mutation({
      query: (body) => ({
        url: `pages`,
        method: "POST",
        body: toFormData(body),
      }),
      invalidatesTags: ["pagesData"],
    }),

    // POST /pages/{id} (multipart, backend route uses POST for updates too)
    editPage: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `pages/${id}`,
        method: "POST",
        body: toFormData({ ...body, _method: "PUT" }),
      }),
      invalidatesTags: ["pagesData", "singlePageData"],
    }),

    // DELETE /pages/{id}
    deletePage: builder.mutation({
      query: (id) => ({
        url: `pages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["pagesData"],
    }),

    // POST /pages/{id}/restore
    restorePage: builder.mutation({
      query: (id) => ({
        url: `pages/${id}/restore`,
        method: "POST",
      }),
      invalidatesTags: ["pagesData"],
    }),
  }),
});

export const {
  useGetPagesQuery,
  useGetSinglePageQuery,
  useCreatePageMutation,
  useEditPageMutation,
  useDeletePageMutation,
  useRestorePageMutation,
} = pagesDataApiSlice;