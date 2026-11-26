import React from 'react';
import "./index.css";
import { lazy, Suspense } from "react";
import { Route, Routes } from 'react-router-dom';

import Layout from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { ToastContainer } from "react-toastify";
import { routes } from "./routes/routeConfig";
import { Spinner } from "./components/ui/Spinner";

const Login = lazy(() =>
  import("./pages/Login/Login").then((m) => ({ default: m.Login }))
);
const Unauthorized = lazy(() =>
  import("./components/Unauthorized").then((m) => ({ default: m.Unauthorized }))
);
const PageNotFound = lazy(() =>
  import("./components/PageNotFound").then((m) => ({ default: m.PageNotFound }))
);

const PageFallback = () => (
  <div className="flex justify-center items-center py-20 min-h-[300px]">
    <Spinner />
  </div>
);

function App() {
  return (
    <>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Rutas generadas dinámicamente */}
          {routes.map((route) => {
            const Component = route.element;
            let element = <Component />;
            if (route.layout) {
              element = <Layout>{element}</Layout>;
            }
            if (route.allowedRoles) {
              element = (
                <RequireAuth allowedRoles={route.allowedRoles}>
                  {element}
                </RequireAuth>
              );
            }
            return <Route key={route.path} path={route.path} element={element} />;
          })}
          <Route path="/login" element={<Login />} />
          <Route path="unauthorized" element={<Unauthorized />} />

/* Legacy route groups removed – routes are now generated from routeConfig.ts */
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Suspense>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default React.memo(App);
