import { Component, ErrorInfo, ReactNode } from "react";
import Button from '@/components/ui/Button';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("[ErrorBoundary caught an error]:", error, errorInfo);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[360px] p-8 text-center bg-white rounded-2xl border border-red-100 shadow-lg m-6">
          <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center font-bold text-2xl mb-4 shadow-sm">
            !
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            {this.props.fallbackTitle || "Ocurrió un error inesperado"}
          </h3>
          <p className="text-sm text-gray-500 max-w-md mb-6 leading-relaxed">
            {this.state.error?.message ||
              "No se pudo cargar la vista solicitada. Los datos y su sesión permanecen seguros."}
          </p>
          <Button
            type="button"
            onClick={this.handleReset}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow transition cursor-pointer"
          >
            Reintentar y recargar
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
