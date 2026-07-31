import { createApi } from "@reduxjs/toolkit/query/react";
import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import baseUrl from "../base_url";

// Public endpoints need no auth token/interceptor - plain fetchBaseQuery is enough
export const publicDataApiSlice = createApi({
  reducerPath: "publicDataApiSlice",
  baseQuery: fetchBaseQuery({ baseUrl }),
  tagTypes: ["publicMenus", "publicPages"],
  endpoints: (builder) => ({
    // GET /public/menus -> nested tree
    getPublicMenus: builder.query({
      query: () => ({
        url: `public/menus`,
        method: "GET",
      }),
      providesTags: ["publicMenus"],
    }),

    // GET /public/pages?menu_id=&search=&per_page=
    getPublicPages: builder.query({
      query: (params) => ({
        url: `public/pages`,
        method: "GET",
        params,
      }),
      providesTags: ["publicPages"],
    }),

    // GET /public/pages/{slug}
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