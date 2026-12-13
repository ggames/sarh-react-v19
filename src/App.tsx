import React from 'react';
import "./index.css";
import { Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { useAppSelector } from './hooks/store';
import Layout from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { ToastContainer } from "react-toastify";
import { routes } from "./routes/routeConfig";
import { Spinner } from "./components/ui/Spinner";

const PageFallback = () => (
  <div className="flex justify-center items-center py-20 min-h-[300px]">
    <Spinner />
  </div>
);

function App() {
  const location = useLocation();
  const { isAuthenticated, loading } = useAppSelector((state) => state.auth);

  // BrowserRouter normaliza la URL base a '/', pero una URL base sin barra
  // puede llegar como pathname vacío en algunos hosts/routers de prueba.
  if (!location.pathname || location.pathname === '') {
    if (loading) return <PageFallback />;
    return <Navigate to={isAuthenticated ? '/' : '/login'} replace />;
  }

  return (
    <>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Rutas generadas dinámicamente desde routeConfig.ts */}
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
        </Routes>
      </Suspense>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default React.memo(App);
