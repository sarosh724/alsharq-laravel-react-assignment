import { combineReducers } from "@reduxjs/toolkit";

import authState from "./slice/authSlice";
import appConfig from "./slice/appConfigSlice";
import commonState from "./slice/commonSlice";
import { authApiSlice } from "./api/authApiSlice";
import { permissionsDataApiSlice } from "./api/permissionsDataApiSlice";
import { rolesDataApiSlice } from "./api/rolesDataApiSlice";
import { usersDataApiSlice } from "./api/userDataApiSlice";
import { menusDataApiSlice } from "./api/menusDataApiSlice";
import { pagesDataApiSlice } from "./api/pagesDataApiSlice"
import { publicDataApiSlice } from "./api/publicDataApiSlice";


const appReducer = combineReducers({
  authState,
  appConfig,
  commonState,
  [authApiSlice.reducerPath]: authApiSlice.reducer,
  [rolesDataApiSlice.reducerPath]: rolesDataApiSlice.reducer,
  [permissionsDataApiSlice.reducerPath]: permissionsDataApiSlice.reducer,
  [usersDataApiSlice.reducerPath]: usersDataApiSlice.reducer,
  [menusDataApiSlice.reducerPath]: menusDataApiSlice.reducer,
  [pagesDataApiSlice.reducerPath]: pagesDataApiSlice.reducer,
  [publicDataApiSlice.reducerPath]: publicDataApiSlice.reducer,
});

export const rootReducer = (state, action) => {
  if (action.type === "RESET_STATE") {
    state = undefined; // Reset all state to undefined, triggering initial state for all reducers
  }
  return appReducer(state, action);
};