import { combineReducers } from "@reduxjs/toolkit";

import authState from "./slice/authSlice";
import appConfig from "./slice/appConfigSlice";
import commonState from "./slice/commonSlice";
import { authApiSlice } from "./api/authApiSlice";
import { permissionsDataApiSlice } from "./api/permissionsDataApiSlice";

import { rolesDataApiSlice } from "./api/rolesDataApiSlice";

// import { categoriesDataApiSlice } from "./api/categoriesDataApiSlice";
// import { subCategoriesDataApiSlice } from "./api/subCategoriesDataApiSlice";

const appReducer = combineReducers({
  authState,
  appConfig,
  commonState,
  [authApiSlice.reducerPath]: authApiSlice.reducer,
  [rolesDataApiSlice.reducerPath]: rolesDataApiSlice.reducer,
  [permissionsDataApiSlice.reducerPath]: permissionsDataApiSlice.reducer,
  // [categoriesDataApiSlice.reducerPath]: categoriesDataApiSlice.reducer,
  // [subCategoriesDataApiSlice.reducerPath]: subCategoriesDataApiSlice.reducer,
  // [childCategoriesDataApiSlice.reducerPath]:
});

export const rootReducer = (state, action) => {
  if (action.type === "RESET_STATE") {
    state = undefined; // Reset all state to undefined, triggering initial state for all reducers
  }
  return appReducer(state, action);
};