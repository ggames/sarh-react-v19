import { useEffect, useState, useMemo } from "react";
import { RootState } from "../../features";
import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { fetchTransformations, deleteTransformation, downloadTransformationPdf } from "../../features/transformation/transformationThunk";
import { Link } from "react-router-dom";
import { FaFilePdf, FaPlus } from "react-icons/fa";
import { AsyncView } from "@/components/ui/AsyncView";
import { fromLegacyAsync } from "@/types/AsyncState";
import { LuTrash2 } from "react-icons/lu";
import { Pagination } from "../../components/ui/Pagination";
import Swal from "sweetalert2";
import Button from '@/components/ui/Button';
import { toast } from "react-toastify";

export const ListOfTransformations = () => {
  const dispatch = useAppDispatch();
  const { transformations, loading, error } = useAppSelector(
    (state: RootState) => state.transformations
  );
  const listState = fromLegacyAsync(transformations, loading, error);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Está seguro?",
      text: "¿Está seguro de que desea eliminar esta transformación?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      await dispatch(deleteTransformation(id));
    }
  };

  const handleDownloadPdf = async (id: number) => {
    try {
      await dispatch(downloadTransformationPdf(id)).unwrap();
      toast.success("PDF de la resolución descargado");
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo descargar el PDF";
      toast.error(message);
    }
  };

  useEffect(() => {
    dispatch(fetchTransformations());
  }, [dispatch]);

  const allTransformations = useMemo(
    () => (Array.isArray(transformations) ? transformations : []),
    [transformations]
  );

  const filteredTransformations = useMemo(() => {
    if (!searchQuery.trim()) return allTransformations;
    const q = searchQuery.toLowerCase();
    return allTransformations.filter(
      (t) =>
        t.resolutionNumber?.toLowerCase().includes(q) ||
        t.reason?.toLowerCase().includes(q) ||
        t.date?.toLowerCase().includes(q) ||
        String(t.id).includes(q)
    );
  }, [allTransformations, searchQuery]);

  const totalPages = Math.ceil(filteredTransformations.length / itemsPerPage) || 1;
  const paginatedTransformations = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTransformations.slice(start, start + itemsPerPage);
  }, [filteredTransformations, currentPage, itemsPerPage]);

  return (
    <div className="container max-w-6xl mx-auto px-4 py-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Transformaciones de Cargos
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Historial de resoluciones y motivos de transformación
          </p>
        </div>

        <Link
          to="/transformacion"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer"
        >
          <FaPlus className="w-3.5 h-3.5" />
          <span>Nueva Transformación</span>
        </Link>
      </div>

      {/* ── Barra de búsqueda ───────────────────────────────────────── */}
      <div className="mb-4 flex items-center gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Buscar por resolución, motivo, fecha o ID…"
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
        />
        {searchQuery && (
          <Button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 transition cursor-pointer"
            title="Limpiar búsqueda"
          >
            ✕
          </Button>
        )}
      </div>

      {searchQuery.length >= 1 && (
        <p className="mb-3 text-xs text-gray-500 text-left">
          {filteredTransformations.length === 0
            ? "Sin resultados para la búsqueda."
            : `Mostrando ${filteredTransformations.length} resultado${
                filteredTransformations.length !== 1 ? "s" : ""
              }.`}
        </p>
      )}

      <AsyncView state={listState}>
        {() => (
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left">
            <thead className="bg-gray-100 border-b border-gray-200 text-left">
              <tr>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  ID
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Resolución
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Fecha Resolución
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Motivo / Descripción
                </th>
                <th scope="col" className="px-6 py-3.5 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {paginatedTransformations.length > 0 ? (
                paginatedTransformations.map((transformation) => (
                  <tr key={transformation.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                      {transformation.id}
                    </td>

                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-900 whitespace-nowrap">
                      {transformation.resolutionNumber}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {transformation.date || "-"}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 max-w-md truncate">
                      {transformation.reason || "-"}
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-2 text-gray-600">
                        {transformation.hasPdf && (
                          <button
                            type="button"
                            onClick={() => handleDownloadPdf(transformation.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer"
                            title="Descargar PDF de la resolución"
                          >
                            <FaFilePdf size={18} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(transformation.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Eliminar transformación"
                        >
                          <LuTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-gray-400">
                    {searchQuery.length >= 1
                      ? "No se encontraron transformaciones con ese criterio."
                      : "No hay transformaciones registradas."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredTransformations.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>
        )}
      </AsyncView>
    </div>
  );
};
