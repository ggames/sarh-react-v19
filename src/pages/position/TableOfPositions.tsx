import { useEffect, useState, useMemo } from "react";
import { RootState } from "../../features";
import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { PositionDto } from "../../models/position.d";
import { Spinner } from "../../components/ui/Spinner";
import { fetchVacantPositions } from "../../features/position/positionThunk";
import { Pagination } from "../../components/ui/Pagination";

interface Props {
  getSelectedPositions: (ids: number[]) => void;
  shouldReset?: boolean;
  onResetDone: () => void;
}

export const TableOfPositions = ({
  getSelectedPositions,
  shouldReset,
  onResetDone,
}: Props) => {
  const dispatch = useAppDispatch();

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedItems, setSelectedItems] = useState<PositionDto[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const { positions, loading } = useAppSelector(
    (state: RootState) => state.positions
  );

  useEffect(() => {
    dispatch(fetchVacantPositions());
  }, [dispatch]);

  useEffect(() => {
    if (shouldReset) {
      setSelectedIds([]);
      setSelectedItems([]);
      onResetDone();
    }
  }, [shouldReset, onResetDone]);

  const allVacant = useMemo(
    () => (Array.isArray(positions) ? positions : []),
    [positions]
  );

  const totalPages = Math.ceil(allVacant.length / itemsPerPage) || 1;
  const paginatedPositions = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return allVacant.slice(start, start + itemsPerPage);
  }, [allVacant, currentPage, itemsPerPage]);

  const handleSelectedItem = (item: PositionDto, isChecked: boolean) => {
    setSelectedIds((prev) => {
      if (isChecked) {
        getSelectedPositions([...prev, item.id]);
        return [...prev, item.id];
      } else {
        const next = prev.filter((id) => id !== item.id);
        getSelectedPositions(next);
        return next;
      }
    });

    setSelectedItems((prev) => {
      if (isChecked) {
        return [...prev, item];
      } else {
        return prev.filter((it) => it.id !== item.id);
      }
    });
  };

  return (
    <div className="mt-4 space-y-4">
      {/* ── Cargos Disponibles ───────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="p-3 bg-gray-100 border-b border-gray-200">
          <h5 className="text-sm font-bold text-gray-700">
            Cargos Vacantes Disponibles
          </h5>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left">
            <thead className="bg-gray-50 border-b border-gray-200 text-left">
              <tr>
                <th scope="col" className="px-4 py-3 text-left w-12">
                  <span className="sr-only">Selección</span>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  ID Cargo
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Nombre Cargo
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Estado
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Cantidad Puntos
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center">
                    <div className="flex justify-center items-center py-4">
                      <Spinner />
                    </div>
                  </td>
                </tr>
              ) : paginatedPositions.length > 0 ? (
                paginatedPositions.map((position) => {
                  const isChecked = selectedIds.includes(position.id);
                  return (
                    <tr
                      key={position.id}
                      className="hover:bg-blue-50/40 transition-colors"
                    >
                      <td className="px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) =>
                            handleSelectedItem(position, e.target.checked)
                          }
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-6 py-3 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                        {position.id}
                      </td>
                      <td className="px-6 py-3 text-left text-sm font-medium text-gray-900 break-words max-w-xs">
                        {position.namePosition}
                      </td>
                      <td className="px-6 py-3 text-left whitespace-nowrap">
                        <span className="px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {position.positionStatus}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-left text-sm text-gray-700 whitespace-nowrap">
                        {Math.floor(
                          (position.pointsAvailable * position.amountPoint) / 100
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-gray-400">
                    No hay cargos vacantes disponibles.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {allVacant.length > 5 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={allVacant.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        )}
      </div>

      {/* ── Cargos Seleccionados ──────────────────────────────────── */}
      {selectedItems.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <div className="p-3 bg-blue-50 border-b border-blue-200">
            <h5 className="text-sm font-bold text-blue-800">
              Cargos Seleccionados ({selectedItems.length})
            </h5>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left">
              <thead className="bg-gray-50 border-b border-gray-200 text-left">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ID Cargo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Nombre Cargo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Cantidad Puntos
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-left">
                {selectedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                      {item.id}
                    </td>
                    <td className="px-6 py-3 text-left text-sm font-medium text-gray-900 whitespace-nowrap">
                      {item.namePosition}
                    </td>
                    <td className="px-6 py-3 text-left text-sm text-gray-700 whitespace-nowrap">
                      {Math.floor(
                        (item.pointsAvailable * item.amountPoint) / 100
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
