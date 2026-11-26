import { useEffect, useState, useMemo } from "react";
import { RootState } from "../../features";
import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { fetchPoints, updatePoint, deletePoint } from "../../features/point/pointThunk";
import { Spinner } from "../../components/ui/Spinner";
import { LuFilePen, LuCheck, LuX, LuTrash2 } from "react-icons/lu";
import { PointWithId } from "@/models/point";
import { Autocomplete } from "@/components/Autocomplete";
import { toast } from "react-toastify";
import { Pagination } from "../../components/ui/Pagination";
import Swal from "sweetalert2";
import Button from '@/components/ui/Button';

export const PointsVirtualizedTable = () => {
  const dispatch = useAppDispatch();
  const { points, loading } = useAppSelector((state: RootState) => state.points);

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Está seguro?",
      text: "¿Está seguro de que desea eliminar este punto de cargo?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      await dispatch(deletePoint(id));
    }
  };

  // Estado para edición individual por fila
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editedValue, setEditedValue] = useState<string>("");
  const [percentageIncrease, setPercentageIncrease] = useState<string>("");
  const [savingId, setSavingId] = useState<number | null>(null);

  // Estado para búsqueda y paginación
  const [selectedPoint, setSelectedPoint] = useState<PointWithId | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const allPoints: PointWithId[] = useMemo(() => (Array.isArray(points) ? points : []), [points]);

  const displayedPoints = useMemo(() => {
    if (selectedPoint) {
      return allPoints.filter((p) => p.id === selectedPoint.id);
    }
    if (searchQuery.length >= 1) {
      const q = searchQuery.toLowerCase();
      return allPoints.filter(
        (p) =>
          p.namePosition.toLowerCase().includes(q) ||
          String(p.positionCode).includes(q) ||
          String(p.id).includes(q)
      );
    }
    return allPoints;
  }, [allPoints, selectedPoint, searchQuery]);

  const totalPages = Math.ceil(displayedPoints.length / itemsPerPage) || 1;
  const paginatedPoints = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return displayedPoints.slice(start, start + itemsPerPage);
  }, [displayedPoints, currentPage, itemsPerPage]);

  const fetchItems = async (query: string): Promise<PointWithId[]> => {
    const q = query.toLowerCase();
    return allPoints.filter(
      (p) =>
        p.namePosition.toLowerCase().includes(q) ||
        String(p.positionCode).includes(q) ||
        String(p.id).includes(q)
    );
  };

  const handleSelect = (point: PointWithId | null) => {
    setSelectedPoint(point);
    setSearchQuery(point ? `${point.namePosition} (${point.positionCode})` : "");
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value === "") setSelectedPoint(null);
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSelectedPoint(null);
    setCurrentPage(1);
  };

  useEffect(() => {
    dispatch(fetchPoints());
  }, [dispatch]);

  // Iniciar edición de un registro
  const handleStartEdit = (point: PointWithId) => {
    setEditingId(point.id);
    setEditedValue(String(point.amountPoint));
    setPercentageIncrease("");
  };

  // Cancelar edición
  const handleCancel = () => {
    setEditingId(null);
    setEditedValue("");
    setPercentageIncrease("");
  };

  // Helper para recalcular el nuevo monto si se ingresa un porcentaje individual
  const handlePercentageChange = (currentAmount: number, pctStr: string) => {
    setPercentageIncrease(pctStr);
    const pct = parseFloat(pctStr);
    if (!isNaN(pct)) {
      const newVal = Math.round(currentAmount * (1 + pct / 100));
      setEditedValue(String(newVal));
    }
  };

  // Guardar cambio individual
  const handleSave = async (point: PointWithId) => {
    const val = Number(editedValue);
    if (isNaN(val) || val < 0) {
      toast.error("Por favor ingrese una cantidad de puntos válida mayor o igual a 0.");
      return;
    }

    setSavingId(point.id);
    try {
      await dispatch(
        updatePoint({
          point_id: point.id,
          amount_point: { amountPositionNew: val },
        })
      ).unwrap();
      await dispatch(fetchPoints()).unwrap();
      toast.success(
        `Puntos del cargo "${point.namePosition}" actualizados a ${val}.`
      );
      handleCancel();
    } catch (error: unknown) {
      const errorMsg =
        typeof error === "string"
          ? error
          : error instanceof Error
          ? error.message
          : "Error al actualizar los puntos del cargo.";
      toast.error(errorMsg);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            Listado de Cargos y Puntos
          </h2>
          <p className="text-xs text-gray-500">
            Haga clic en el botón de edición para modificar individualmente los puntos de un cargo.
          </p>
        </div>
      </div>

      {/* ── Barra de búsqueda ───────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <Autocomplete<PointWithId>
          value={searchQuery}
          onChange={handleSearchChange}
          onSelect={handleSelect}
          fetchItems={fetchItems}
          placeholder="Buscar por nombre de cargo, código o ID…"
          debounceMs={200}
          minChars={1}
          className="flex-1"
          inputClassName="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
          renderItem={(point, highlighted) => (
            <div
              className={`flex items-center gap-3 p-2 text-left ${
                highlighted ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-700"
              }`}
            >
              <span className="text-xs text-gray-400 w-8 shrink-0">
                #{point.id}
              </span>
              <span>
                {point.namePosition} (Cód: {point.positionCode})
              </span>
            </div>
          )}
        />

        {searchQuery && (
          <Button
            type="button"
            onClick={clearSearch}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 transition cursor-pointer"
            title="Limpiar búsqueda"
          >
            ✕
          </Button>
        )}
      </div>

      {searchQuery.length >= 1 && (
        <p className="text-xs text-gray-500 text-left">
          {displayedPoints.length === 0
            ? "Sin resultados para la búsqueda."
            : `Mostrando ${displayedPoints.length} resultado${
                displayedPoints.length !== 1 ? "s" : ""
              }.`}
        </p>
      )}

      {/* ── Tabla de Puntos con formato uniforme y paginación ────────── */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left">
            <thead className="bg-gray-100 border-b border-gray-200 text-left">
              <tr>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  ID Punto
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Nombre Cargo
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Código Cargo
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Cantidad Puntos
                </th>
                <th scope="col" className="px-6 py-3.5 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <div className="flex justify-center items-center py-4">
                      <Spinner />
                    </div>
                  </td>
                </tr>
              ) : paginatedPoints.length > 0 ? (
                paginatedPoints.map((point) => {
                  const isEditing = editingId === point.id;
                  const isSaving = savingId === point.id;

                  return (
                    <tr
                      key={point.id}
                      className={`hover:bg-blue-50/40 transition-colors ${
                        isEditing ? "bg-blue-50/70" : ""
                      }`}
                    >
                      <td className="px-6 py-4 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                        #{point.id}
                      </td>

                      <td className="px-6 py-4 text-left text-sm font-medium text-gray-900 break-words">
                        {point.namePosition}
                      </td>

                      <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                        {point.positionCode}
                      </td>

                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex items-center justify-center gap-2">
                            <input
                              type="number"
                              min="0"
                              value={editedValue}
                              onChange={(e) => setEditedValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSave(point);
                                if (e.key === "Escape") handleCancel();
                              }}
                              disabled={isSaving}
                              className="w-24 rounded border border-blue-500 bg-white px-2 py-1 text-left font-semibold text-gray-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                              placeholder="Puntos"
                              autoFocus
                            />

                            <div className="flex items-center gap-1 text-[11px] text-gray-500">
                              <span>ó:</span>
                              <input
                                type="number"
                                step="0.1"
                                placeholder="+%"
                                value={percentageIncrease}
                                onChange={(e) =>
                                  handlePercentageChange(point.amountPoint, e.target.value)
                                }
                                disabled={isSaving}
                                className="w-14 rounded border border-gray-300 bg-white px-1.5 py-1 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                                title="Calcular nuevo valor aplicando porcentaje"
                              />
                              <span>%</span>
                            </div>
                          </div>
                        ) : (
                          <span
                            onClick={() => handleStartEdit(point)}
                            className="inline-block px-3 py-1 font-semibold text-gray-800 rounded bg-gray-100 hover:bg-blue-100 hover:text-blue-800 transition cursor-pointer"
                            title="Clic para editar puntos"
                          >
                            {point.amountPoint}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSave(point)}
                              disabled={isSaving || !editedValue.trim()}
                              className="inline-flex h-8 items-center justify-center gap-1.5 rounded bg-green-600 px-3 text-xs font-medium text-white shadow hover:bg-green-700 disabled:opacity-50 transition cursor-pointer"
                              title="Guardar cambios (Enter)"
                            >
                              {isSaving ? (
                                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <LuCheck size={18} />
                              )}
                              <span>Guardar</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleCancel}
                              disabled={isSaving}
                              className="inline-flex h-8 items-center justify-center gap-1.5 rounded bg-gray-400 px-3 text-xs font-medium text-white hover:bg-gray-500 disabled:opacity-50 transition cursor-pointer"
                              title="Cancelar edición (Esc)"
                            >
                              <LuX size={18} />
                              <span>Cancelar</span>
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(point)}
                              className="inline-flex h-8 items-center justify-center gap-1.5 rounded px-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer"
                              title="Editar cantidad de puntos"
                            >
                              <LuFilePen size={18} />
                              <span className="text-xs font-medium">Modificar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(point.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Eliminar punto de cargo"
                            >
                              <LuTrash2 size={18} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-gray-400">
                    {searchQuery.length >= 1
                      ? "No se encontraron cargos con ese criterio."
                      : "No hay registros de cargos disponibles."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={displayedPoints.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>
    </div>
  );
};