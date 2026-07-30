import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { persistReducer, persistStore } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { authApiSlice } from "./api/authApiSlice";

import { rolesDataApiSlice } from "./api/rolesDataApiSlice";
import { rootReducer } from "./rootReducer";
import { permissionsDataApiSlice } from "./api/permissionsDataApiSlice";


const persistConfig = {
  key: "root",
  storage,
  whitelist: ["authState", "appConfig", "commonState"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      authApiSlice.middleware,
      rolesDataApiSlice.middleware,
      permissionsDataApiSlice.middleware,
      // shopDataApiSlice.middleware,
    ),
  devTools: import.meta.env.VITE_APP_ENV !== "PRODUCTION" ? true : false,
});

export const persistor = persistStore(store);

setupListeners(store.dispatch);
