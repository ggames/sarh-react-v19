import { useEffect, useState, useMemo } from "react";
import { RootState } from "../../features";
import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { fetchOriginPositions } from "../../features/position/positionThunk";
import { Spinner } from "../../components/ui/Spinner";
import { Pagination } from "../../components/ui/Pagination";

export const OriginPositions = ({ originId }: { originId: number }) => {
  const dispatch = useAppDispatch();
  const { originPositions, loading } = useAppSelector(
    (state: RootState) => state.positions
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  useEffect(() => {
    if (originId) {
      dispatch(fetchOriginPositions({ originId }));
    }
  }, [dispatch, originId]);

  const allOrigin = useMemo(
    () => (Array.isArray(originPositions) ? originPositions : []),
    [originPositions]
  );

  const totalPages = Math.ceil(allOrigin.length / itemsPerPage) || 1;
  const paginatedOrigin = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return allOrigin.slice(start, start + itemsPerPage);
  }, [allOrigin, currentPage, itemsPerPage]);

  return (
    <div className="mt-6 space-y-3">
      <div>
        <h5 className="text-sm font-bold text-gray-700">
          Cargos de Origen
        </h5>
        <p className="text-xs text-gray-500">
          Cargos anteriores asociados a esta transformación
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left">
            <thead className="bg-gray-100 border-b border-gray-200 text-left">
              <tr>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  ID
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Departamento / Cargo
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Estado Cargo
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Puntos Disponibles
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center">
                    <div className="flex justify-center items-center py-4">
                      <Spinner />
                    </div>
                  </td>
                </tr>
              ) : paginatedOrigin.length > 0 ? (
                paginatedOrigin.map((position) => (
                  <tr
                    key={position.id}
                    className="hover:bg-blue-50/40 transition-colors"
                  >
                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                      {position.id}
                    </td>
                    <td className="px-6 py-4 text-left text-sm whitespace-nowrap">
                      <div className="text-xs text-gray-500">{position.nameUnit}</div>
                      <div className="font-medium text-gray-900">{position.namePosition}</div>
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        {position.positionStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {position.pointsAvailable}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-gray-400">
                    No hay cargos de origen vinculados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {allOrigin.length > 5 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={allOrigin.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        )}
      </div>
    </div>
  );
};
