import { useAppDispatch, useAppSelector } from "../../hooks/store";
import React, { useEffect, useState, useMemo } from "react";
import { searchPlantReport } from "../../features/plant-report/plantReportThunk";
import { PlantFilter } from "../../models/plantFilter";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { RootState } from "../../features";
import { fetchPoints } from "../../features/point/pointThunk";
import { Select } from "../../components/ui/Select";
import { downloadExcel } from "./download-excel";
import { FaFileExcel } from "react-icons/fa";
import { Spinner } from "../../components/ui/Spinner";
import { Pagination } from "../../components/ui/Pagination";
import { PlantStatus } from "../../constants/PlantStatus";

export const PlantReport = () => {
  const filter: PlantFilter = {
    subject: "",
    department: "",
    teacher: "",
    namePosition: "",
    status: "",
  };

  const [search, setSearch] = useState(filter);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const dispatch = useAppDispatch();
  const { data, loading, error } = useAppSelector(
    (state) => state.plantReport
  );
  const { points } = useAppSelector((state: RootState) => state.points);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSearch((prev) => ({
      ...prev,
      [name]: value,
    }));
    setCurrentPage(1);
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSearch((prev) => ({
      ...prev,
      [name]: value,
    }));
    setCurrentPage(1);
  };

  useEffect(() => {
    dispatch(fetchPoints());
  }, [dispatch]);

  // Dispara la búsqueda automáticamente con debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      dispatch(searchPlantReport(search));
    }, 500);

    return () => clearTimeout(handler);
  }, [search, dispatch]);

  const allData = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const totalPages = Math.ceil(allData.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return allData.slice(start, start + itemsPerPage);
  }, [allData, currentPage, itemsPerPage]);

  const onSubmit = async () => {
    await downloadExcel(search);
  };

  return (
    <div className="container max-w-6xl mx-auto px-4 py-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Informe de Planta
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Búsqueda combinada, consulta detallada y exportación a Excel
          </p>
        </div>

        <Button
          type="button"
          onClick={onSubmit}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer self-start sm:self-auto"
        >
          <FaFileExcel className="w-4 h-4" />
          <span>Descargar Excel</span>
        </Button>
      </div>

      {/* ── Filtros ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-200">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1 text-left">
            Agente
          </label>
          <Input
            name="teacher"
            value={search.teacher}
            placeholder="Apellido o nombre…"
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1 text-left">
            Materia
          </label>
          <Input
            name="subject"
            value={search.subject}
            placeholder="Nombre de materia…"
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1 text-left">
            Departamento
          </label>
          <Input
            name="department"
            value={search.department}
            placeholder="Nombre departamento…"
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1 text-left">
            Tipo de Cargo
          </label>
          <Select
            name="namePosition"
            value={search.namePosition}
            onChange={handleSelectChange}
          >
            <option value="">Todos los cargos</option>
            {points.map((point) => (
              <option key={point.id} value={point.namePosition}>
                {point.namePosition}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1 text-left">
            Estado Planta
          </label>
          <Select
            name="status"
            value={search.status}
            onChange={handleSelectChange}
          >
            <option value="">Todos los estados</option>
            {(Object.entries(PlantStatus) as [string, string][]).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      {/* ── Tabla con formato uniforme y paginación ────────────────── */}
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
                  Materia
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Cargo
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Estado
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Carácter
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Última Fecha
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Último Motivo
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <div className="flex justify-center items-center py-4">
                      <Spinner />
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length > 0 ? (
                paginatedData.map((plant) => (
                  <tr key={plant.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                      {plant.id}
                    </td>

                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-900 whitespace-nowrap">
                      {plant.lastname}, {plant.firstname}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {plant.nameSubUnit}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {plant.namePosition}
                    </td>

                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        {plant.currentStatusID}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {plant.characterplantID}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {plant.lastMovementDate ?? "-"}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {plant.lastMovementReason ?? "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-gray-400">
                    No se encontraron resultados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={allData.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>
    </div>
  );
};
