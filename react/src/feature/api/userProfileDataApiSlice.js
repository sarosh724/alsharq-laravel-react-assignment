import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithInterceptor as baseQuery } from "../instance";

export const userProfileDataApiSlice = createApi({
  reducerPath: "userProfileDataApiSlice",
  baseQuery,
  tagTypes: [""],
  endpoints: (builder) => ({
    getUserType: builder.query({
      query: (body) => ({
        url: `common/getUserType`,
        method: "GET",
        body,
      }),
    }),
    getUserTypeData: builder.query({
      query: (body) => ({
        url: `common/getUserTypeData`,
        method: "POST",
        body,
      }),
    }),
    getUserProfile: builder.query({
      query: (body) => ({
        url: `common/getUserProfile`,
        method: "POST",
        body,
      }),
    }),
    updateUserProfileImage: builder.mutation({
      query: (body) => ({
        url: `common/updateUserProfileImage`,
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useGetUserTypeQuery,
  useLazyGetUserTypeQuery,
  useGetUserTypeDataQuery,
  useGetUserProfileQuery,
  useUpdateUserProfileImageMutation,
} = userProfileDataApiSlice;
