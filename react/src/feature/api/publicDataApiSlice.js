import { createApi } from "@reduxjs/toolkit/query/react";
import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import baseUrl from "../base_url";

export const publicDataApiSlice = createApi({
  reducerPath: "publicDataApiSlice",
  baseQuery: fetchBaseQuery({ baseUrl }),
  tagTypes: ["publicMenus", "publicPages"],
  endpoints: (builder) => ({
    getPublicMenus: builder.query({
      query: () => ({
        url: `public/menus`,
        method: "GET",
      }),
      providesTags: ["publicMenus"],
    }),
    getPublicPages: builder.query({
      query: (params) => ({
        url: `public/pages`,
        method: "GET",
        params,
      }),
      providesTags: ["publicPages"],
    }),
    getPublicPageBySlug: builder.query({
      query: (slug) => ({
        url: `public/pages/${slug}`,
        method: "GET",
      }),
      providesTags: ["publicPages"],
    }),
  }),
});

export const {
  useGetPublicMenusQuery,
  useGetPublicPagesQuery,
  useGetPublicPageBySlugQuery,
} = publicDataApiSlice;