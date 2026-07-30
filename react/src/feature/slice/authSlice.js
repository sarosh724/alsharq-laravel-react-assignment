import { createSlice } from "@reduxjs/toolkit";

const initialState = { token: null, user_id: null, user_type: null, shop_info: null, user: null, user_profile_image: null };

const authSlice = createSlice({
  name: "authState",
  initialState,
  reducers: {
    setToken(state, action) {
      state.token = action?.payload || null;
    },
    setUserId(state, action) {
      state.user_id = action?.payload || null;
    },
    setUser(state, action) {
      state.user = action?.payload || null;
    },
    setUserProfileImage(state, action) {
      state.user_profile_image = action?.payload || null;
    },
    setUserType(state, action) {
      state.user_type = action?.payload || null;
    },
    setShopInfo(state, action) {
      state.shop_info = action?.payload || null;
    },
    setShopLogo(state, action) {
      state.shop_logo = action?.payload || null;
    },
    setIsBranchFilterActive(state, action) {
      state.is_branch_filter_active = action?.payload || null;
    }
  },
});

export const { setToken, setUserId, setUserType, setShopInfo, setUser, setUserProfileImage, setShopLogo, setIsBranchFilterActive } = authSlice.actions;
export default authSlice.reducer;
