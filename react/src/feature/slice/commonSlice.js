import { createSlice } from "@reduxjs/toolkit";

const initialState = {
};

const commonSlice = createSlice({
  name: "commonState",
  initialState,
  reducers: {
    setShowWebLoader(state, action) {
      state.showWebLoader = action?.payload || false;
    },
  },
});

export const {
  setShowWebLoader,
} = commonSlice.actions;
export default commonSlice.reducer;
