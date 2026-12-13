import { useEffect, useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { RootState } from "../../features";
import { Link, useLocation } from "react-router-dom";
import { LuFilePen, LuTrash2 } from "react-icons/lu";
import { AsyncView } from "@/components/ui/AsyncView";
import { fromLegacyAsync } from "@/types/AsyncState";
import { fetchPlantPositions, deletePlantPosition } from "../../features/plant/plantPositionThunk";
import { FaPlus } from "react-icons/fa";
import { Pagination } from "../../components/ui/Pagination";
import Swal from "sweetalert2";
import Button from '@/components/ui/Button';

export const StaffingPlans = () => {
  const { plantDTOs, loading, error } = useAppSelector((state: RootState) => state.plants);
  const dispatch = useAppDispatch();
  const listState = fromLegacyAsync(plantDTOs, loading, error);
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Está seguro?",
      text: "¿Está seguro de que desea eliminar esta designación de planta?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      await dispatch(deletePlantPosition(id));
    }
  };

  useEffect(() => {
    if (location.pathname === "/plantas") {
      dispatch(fetchPlantPositions());
    }
  }, [dispatch, location.pathname]);

  const allPlants = useMemo(() => (Array.isArray(plantDTOs) ? plantDTOs : []), [plantDTOs]);

  const filteredPlants = useMemo(() => {
    if (!searchQuery.trim()) return allPlants;
    const q = searchQuery.toLowerCase();
    return allPlants.filter(
      (p) =>
        p.lastname?.toLowerCase().includes(q) ||
        p.firstname?.toLowerCase().includes(q) ||
        p.document?.toLowerCase().includes(q) ||
        p.nameSubUnit?.toLowerCase().includes(q) ||
        p.namePosition?.toLowerCase().includes(q) ||
        String(p.id).includes(q) ||
        String(p.positionId ?? "").includes(q)
    );
  }, [allPlants, searchQuery]);

  const totalPages = Math.ceil(filteredPlants.length / itemsPerPage) || 1;
  const paginatedPlants = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPlants.slice(start, start + itemsPerPage);
  }, [filteredPlants, currentPage, itemsPerPage]);

  return (
    <div className="container max-w-6xl mx-auto px-4 py-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Planta de Cargos
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Gestión y asignaciones de agentes en cargos y materias
          </p>
        </div>

        <Link
          to="/planta/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer"
        >
          <FaPlus className="w-3.5 h-3.5" />
          <span>Nueva Asignación</span>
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
          placeholder="Buscar por agente, documento, materia o cargo…"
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
          {filteredPlants.length === 0
            ? "Sin resultados para la búsqueda."
            : `Mostrando ${filteredPlants.length} resultado${
                filteredPlants.length !== 1 ? "s" : ""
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
                  Agente
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Documento
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Materia / Cargo
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Estado
                </th>
                <th scope="col" className="px-6 py-3.5 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {paginatedPlants.length > 0 ? (
                paginatedPlants.map((plant) => (
                  <tr key={plant.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                      {plant.id}
                    </td>

                    <td className="px-6 py-4 text-left text-sm whitespace-nowrap">
                      <div className="font-medium text-gray-900">{plant.lastname}</div>
                      <div className="text-gray-500 text-xs">{plant.firstname}</div>
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {plant.document}
                    </td>

                    <td className="px-6 py-4 text-left text-sm whitespace-nowrap">
                      <div className="font-medium text-gray-900">{plant.nameSubUnit}</div>
                      <div className="text-gray-600 text-xs">ID cargo: {plant.positionId ?? "-"}</div>
                      <div className="text-gray-500 text-xs">{plant.namePosition}</div>
                    </td>

                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        {plant.currentStatusID}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-2 text-gray-600">
                        <Link
                          to={`/planta/edit/${plant.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Editar planta"
                        >
                          <LuFilePen size={18} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(plant.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Eliminar planta"
                        >
                          <LuTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-gray-400">
                    {searchQuery.length >= 1
                      ? "No se encontraron plantas con ese criterio."
                      : "No hay registros disponibles."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredPlants.length}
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
