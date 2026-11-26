import { useCallback, useEffect, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import Button from "../../../components/ui/Button";
import { Pagination } from "../../../components/ui/Pagination";
import { computeAvailablePoints } from "../../../domain/plant/plantPosition";
import { fetchAvailablePositions } from "../../../features/position/positionThunk";
import { useAppDispatch, useAppSelector } from "../../../hooks/store";
import { PositionDto } from "../../../models/position";
import {
  plantPositionCreateDefaults,
  PlantPositionCreateForm,
} from "./plantPositionCreateSchema";

export const PositionTab = () => {
  const dispatch = useAppDispatch();
  const { positions, loading } = useAppSelector((state) => state.positions);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const {
    watch,
    register,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<PlantPositionCreateForm>();

  const selectedPosition = watch("position");
  const selectedItemId = selectedPosition?.id;

  useEffect(() => {
    dispatch(fetchAvailablePositions());
  }, [dispatch]);

  useEffect(() => {
    if (selectedItemId && selectedItemId > 0) {
      clearErrors("position.id");
    }
  }, [selectedItemId, clearErrors]);

  const handleSelectedItem = useCallback(
    (item: PositionDto) => {
      setValue("position", {
        id: item.id,
        namePosition: item.namePosition,
        nameUnit: item.nameUnit ?? "",
        pointsAvailable: item.pointsAvailable,
        positionStatus: item.positionStatus as unknown as
          | "ACTIVO"
          | "VACANTE_DEFINITIVA"
          | "VACANTE_TRANSITORIA"
          | "SUPRIMIDO",
      });
    },
    [setValue]
  );

  const handleUnselectItem = () => {
    setValue("position", plantPositionCreateDefaults.position);
  };

  const filteredPositions = useMemo(() => {
    if (!searchTerm.trim()) return positions;
    const term = searchTerm.toLowerCase();
    return positions.filter(
      (p) =>
        p.id.toString().includes(term) ||
        p.namePosition.toLowerCase().includes(term) ||
        p.positionStatus.toLowerCase().includes(term)
    );
  }, [positions, searchTerm]);

  const totalPages = Math.ceil(filteredPositions.length / pageSize) || 1;
  const paginatedPositions = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredPositions.slice(start, start + pageSize);
  }, [filteredPositions, page, pageSize]);

  const selectedItem =
    positions.find((p) => p.id === Number(selectedItemId)) || null;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mb-3">
          <h3 className="text-base font-semibold text-gray-800">
            Cargos Disponibles
          </h3>
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Buscar por ID, nombre o estado..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
            {searchTerm && (
              <Button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm font-semibold cursor-pointer"
              >
                ✕
              </Button>
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Id Cargo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Nombre Cargo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Estado Cargo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Cantidad Puntos
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Seleccionar
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500">
                      Cargando cargos disponibles...
                    </td>
                  </tr>
                ) : paginatedPositions.length > 0 ? (
                  paginatedPositions.map((position) => (
                    <tr
                      key={position.id}
                      className={`hover:bg-gray-50 transition-colors ${
                        selectedItem?.id === position.id ? "bg-blue-50/50" : ""
                      }`}
                    >
                      <td className="px-6 py-3 whitespace-nowrap text-left text-sm font-medium text-gray-700">
                        {position.id}
                      </td>
                      <td className="px-6 py-3 text-left text-sm text-gray-600 capitalize">
                        {position.namePosition.toLowerCase()}
                      </td>
                      <td className="px-6 py-3 text-left text-sm text-gray-600 capitalize">
                        {position.positionStatus.toLowerCase()}
                      </td>
                      <td className="px-6 py-3 text-left text-sm text-gray-600">
                        {computeAvailablePoints(
                          position.pointsAvailable,
                          position.amountPoint
                        )}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-left text-sm">
                        <input
                          type="radio"
                          name="selected"
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                          checked={selectedItem?.id === position.id}
                          onChange={() => handleSelectedItem(position)}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">
                      No hay cargos disponibles.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filteredPositions.length}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setPage(1);
            }}
            pageSizeOptions={[5, 10, 20]}
          />
        </div>

        <input
          type="hidden"
          {...register("position.id", { valueAsNumber: true })}
        />
        {errors.position?.id && (
          <p className="text-red-500 text-sm mt-1">
            {errors.position.id.message}
          </p>
        )}
      </div>

      <div>
        <h3 className="text-base font-semibold text-gray-800 mb-3">
          Cargo Seleccionado
        </h3>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Id Cargo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Nombre Cargo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Estado Cargo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Cantidad Puntos
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {selectedItem ? (
                  <tr key={selectedItem.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 whitespace-nowrap text-left text-sm font-medium text-gray-700">
                      {selectedItem.id}
                    </td>
                    <td className="px-6 py-3 text-left text-sm text-gray-600 capitalize">
                      {selectedItem.namePosition.toLowerCase()}
                    </td>
                    <td className="px-6 py-3 text-left text-sm text-gray-600">
                      {selectedItem.positionStatus}
                    </td>
                    <td className="px-6 py-3 text-left text-sm text-gray-600">
                      {computeAvailablePoints(
                        selectedItem.pointsAvailable,
                        selectedItem.amountPoint
                      )}
                    </td>
                    <td className="px-6 py-3 whitespace-nowrap text-left text-sm">
                      <Button
                        type="button"
                        onClick={() => handleUnselectItem()}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg cursor-pointer transition-colors shadow-sm"
                      >
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">
                      No hay ningún cargo seleccionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
