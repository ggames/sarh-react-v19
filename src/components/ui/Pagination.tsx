import React from "react";
import { LuChevronLeft, LuChevronRight, LuChevronsLeft, LuChevronsRight } from "react-icons/lu";
import Button from '@/components/ui/Button';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (size: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  pageSize,
  onPageChange,
  onItemsPerPageChange,
  onPageSizeChange,
  pageSizeOptions,
}) => {
  const currentSize = pageSize ?? itemsPerPage ?? 10;
  const handleSizeChange = onPageSizeChange ?? onItemsPerPageChange;
  const from = totalItems === 0 ? 0 : (currentPage - 1) * currentSize + 1;
  const to = Math.min(currentPage * currentSize, totalItems);
  const sizeOptions = pageSizeOptions ?? [5, 10, 20, 50];

  // Generar ventana de páginas visibles (máximo 5 botones numéricos)
  const getVisiblePages = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (currentPage > 3) {
        pages.push("...");
      }
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) {
        pages.push("...");
      }
      pages.push(totalPages);
    }
    return pages;
  };

  if (totalItems === 0 && totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 bg-gray-50/80 border-t border-gray-200 text-sm text-gray-700 select-none">
      <div className="flex items-center gap-3">
        <span>
          Mostrando <span className="font-semibold text-gray-900">{from}</span> a{" "}
          <span className="font-semibold text-gray-900">{to}</span> de{" "}
          <span className="font-semibold text-gray-900">{totalItems}</span> registros
        </span>

        {handleSizeChange && (
          <div className="hidden sm:flex items-center gap-1.5 ml-4 text-xs text-gray-600">
            <span>Por pág:</span>
            <select
              value={currentSize}
              onChange={(e) => {
                handleSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              className="border border-gray-300 rounded px-1.5 py-0.5 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              {sizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <nav aria-label="Paginación" className="flex items-center gap-1">
        {/* Ir al primero */}
        <Button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={currentPage <= 1}
          title="Primera página"
          className="p-1.5 rounded-md border border-gray-300 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed transition cursor-pointer"
        >
          <LuChevronsLeft size={16} />
        </Button>

        {/* Anterior */}
        <Button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          title="Página anterior"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed transition cursor-pointer text-xs font-medium"
        >
          <LuChevronLeft size={15} />
          <span>Anterior</span>
        </Button>

        {/* Números de página */}
        <div className="hidden sm:flex items-center gap-1 mx-1">
          {getVisiblePages().map((page, index) => {
            if (page === "...") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 py-1 text-gray-400 font-bold"
                >
                  …
                </span>
              );
            }

            const pageNum = Number(page);
            const isActive = pageNum === currentPage;

            return (
              <Button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={isActive ? "page" : undefined}
                className={`min-w-[32px] h-8 px-2 text-xs font-medium rounded-md transition cursor-pointer flex items-center justify-center ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm font-semibold"
                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {pageNum}
              </Button>
            );
          })}
        </div>

        {/* Indicador móvil simplificado */}
        <span className="sm:hidden px-2 text-xs text-gray-600">
          {currentPage} / {totalPages || 1}
        </span>

        {/* Siguiente */}
        <Button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages || totalPages === 0}
          title="Página siguiente"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed transition cursor-pointer text-xs font-medium"
        >
          <span>Siguiente</span>
          <LuChevronRight size={15} />
        </Button>

        {/* Ir al último */}
        <Button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage >= totalPages || totalPages === 0}
          title="Última página"
          className="p-1.5 rounded-md border border-gray-300 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed transition cursor-pointer"
        >
          <LuChevronsRight size={16} />
        </Button>
      </nav>
    </div>
  );
};

export default React.memo(Pagination);