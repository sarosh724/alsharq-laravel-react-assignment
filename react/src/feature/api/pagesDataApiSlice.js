import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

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
    getPages: builder.query({
      query: (params) => ({
        url: `pages`,
        method: "GET",
        params,
      }),
      providesTags: ["pagesData"],
    }),
    getSinglePage: builder.query({
      query: (id) => ({
        url: `pages/${id}`,
        method: "GET",
      }),
      providesTags: ["singlePageData"],
    }),
    createPage: builder.mutation({
      query: (body) => ({
        url: `pages`,
        method: "POST",
        body: toFormData(body),
      }),
      invalidatesTags: ["pagesData"],
    }),
    editPage: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `pages/${id}`,
        method: "POST",
        body: toFormData({ ...body, _method: "PUT" }),
      }),
      invalidatesTags: ["pagesData", "singlePageData"],
    }),
    deletePage: builder.mutation({
      query: (id) => ({
        url: `pages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["pagesData"],
    }),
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