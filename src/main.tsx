import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { Provider } from "react-redux";
import { store } from "./features/index";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./api/queryClient";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AuthBootstrap } from "./components/AuthBootstrap";
import { Spinner } from "./components/ui/Spinner";
import { assertSecureApiConfig } from "./config/apiConfig";

assertSecureApiConfig();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary fallbackTitle="Error crítico en la aplicación">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Provider store={store}>
            <AuthBootstrap />
            <Suspense
              fallback={
                <div className="flex h-screen w-screen items-center justify-center bg-gray-50">
                  <Spinner />
                </div>
              }
            >
              <App />
            </Suspense>
          </Provider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>
);
