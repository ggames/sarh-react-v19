import { useEffect, useState, useMemo } from "react";
import { FaPlus } from "react-icons/fa";
import { RootState } from "../../features";
import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { AsyncView } from "@/components/ui/AsyncView";
import { fromLegacyAsync } from "@/types/AsyncState";
import { Link } from "react-router-dom";
import { LuFilePen, LuTrash2 } from "react-icons/lu";
import { fetchSuborganizationalUnits, deleteOrganizationalSubUnit } from "../../features/suborganizational/suborganizationalThunk";
import { Pagination } from "../../components/ui/Pagination";
import Swal from "sweetalert2";
import Button from '@/components/ui/Button';

export const TableSubOrganizational = () => {
  const dispatch = useAppDispatch();
  const { suborganizationalDTOs, loading, error } = useAppSelector(
    (state: RootState) => state.suborganizationals
  );
  const listState = fromLegacyAsync(suborganizationalDTOs, loading, error);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Está seguro?",
      text: "¿Está seguro de que desea eliminar esta cátedra/área?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      await dispatch(deleteOrganizationalSubUnit(id));
    }
  };

  useEffect(() => {
    dispatch(fetchSuborganizationalUnits());
  }, [dispatch]);

  const allSubunits = useMemo(
    () => (Array.isArray(suborganizationalDTOs) ? suborganizationalDTOs : []),
    [suborganizationalDTOs]
  );

  const filteredSubunits = useMemo(() => {
    if (!searchQuery.trim()) return allSubunits;
    const q = searchQuery.toLowerCase();
    return allSubunits.filter(
      (s) =>
        s.nameSubUnit?.toLowerCase().includes(q) ||
        s.guaraniCode?.toLowerCase().includes(q) ||
        s.nameUnit?.toLowerCase().includes(q) ||
        String(s.id).includes(q)
    );
  }, [allSubunits, searchQuery]);

  const totalPages = Math.ceil(filteredSubunits.length / itemsPerPage) || 1;
  const paginatedSubunits = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSubunits.slice(start, start + itemsPerPage);
  }, [filteredSubunits, currentPage, itemsPerPage]);

  return (
    <div className="container max-w-6xl mx-auto px-4 py-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Materias / Subunidades
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Gestión de materias académicas y códigos guaraní
          </p>
        </div>

        <Link
          to="/materia/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer"
        >
          <FaPlus className="w-3.5 h-3.5" />
          <span>Nueva Materia</span>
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
          placeholder="Buscar por materia, código guaraní o departamento…"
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
          {filteredSubunits.length === 0
            ? "Sin resultados para la búsqueda."
            : `Mostrando ${filteredSubunits.length} resultado${
                filteredSubunits.length !== 1 ? "s" : ""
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
                  Materia
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Código Guaraní
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Departamento
                </th>
                <th scope="col" className="px-6 py-3.5 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {paginatedSubunits.length > 0 ? (
                paginatedSubunits.map((suborganizational) => (
                  <tr key={suborganizational.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                      {suborganizational.id}
                    </td>

                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-900 whitespace-nowrap">
                      {suborganizational.nameSubUnit}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {suborganizational.guaraniCode ?? "N/A"}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {suborganizational.nameUnit}
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-2 text-gray-600">
                        <Link
                          to={`/materia/edit/${suborganizational.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Editar materia"
                        >
                          <LuFilePen size={18} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(suborganizational.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Eliminar materia"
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
                      ? "No se encontraron materias con ese criterio."
                      : "No hay materias registradas."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredSubunits.length}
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
