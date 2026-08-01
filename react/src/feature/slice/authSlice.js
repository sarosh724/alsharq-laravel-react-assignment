import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: null,
  user_id: null,
  user: null,
  permissions: [],
};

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
      const user = action?.payload || null;
      state.user = user;
      state.permissions = user?.role?.permissions ?? [];
    },
    logout(state) {
      state.token = null;
      state.user_id = null;
      state.user = null;
      state.permissions = [];
    },
  },
});

export const { setToken, setUserId, setUser, logout } = authSlice.actions;
export default authSlice.reducer;