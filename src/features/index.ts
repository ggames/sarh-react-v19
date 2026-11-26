import { configureStore } from "@reduxjs/toolkit";

import agentReducer from "./agent/agentSlice";
import pointReducer from "./point/pointSlice";
import positionReducer from "./position/positionSlice";
import { plantReducer } from "./plant/plantSlice";
import sidebarReducer from "./sidebar/sidebarSlice";
import transformationReducer from "./transformation/transformationSlice";
import organizationalReducer from "./organization/organizationalSlice";
import planthistoryReducer from "./planthistory/planthistorySlice";
import plantReportReducer from "./plant-report/plantReportSlice";
import { subOrganizationalReducer } from "./suborganizational/suborganizationalSlice";
import { authReducer } from "./user";
import { userReducer } from "./user/userSlice";
import { roleReducer } from "./role/roleSlice";
import { sessionPersistenceMiddleware } from "./user/sessionPersistenceMiddleware";
import { notificationMiddleware } from "./notifications/notificationMiddleware";
import operationsReducer from "./operations/operationsSlice";
import { operationTrackingMiddleware } from "./operations/operationTrackingMiddleware";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    agents: agentReducer,
    plantReport: plantReportReducer,
    points: pointReducer,
    positions: positionReducer,
    plants: plantReducer,
    planthistory: planthistoryReducer,
    transformations: transformationReducer,
    organizationals: organizationalReducer,
    suborganizationals: subOrganizationalReducer,
    users: userReducer,
    isSideBarOpen: sidebarReducer,
    role: roleReducer,
    operations: operationsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(
      sessionPersistenceMiddleware.middleware,
      notificationMiddleware.middleware,
      operationTrackingMiddleware
    ),
});

export type AppStore = typeof store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
