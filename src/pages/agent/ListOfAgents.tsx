import { useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { Spinner } from "../../components/ui/Spinner";
import { LuFilePen, LuTrash2 } from "react-icons/lu";
import { FaPlus } from "react-icons/fa";
import { useAgents, useDeleteAgent } from "../../hooks/agent/useAgent";
import { Autocomplete } from "../../components/Autocomplete";
import { AgentWithId } from "@/models/agent";
import { Button } from '../../components/ui/Button';

import Swal from "sweetalert2";
import { Pagination } from "../../components/ui/Pagination";

function buildFetchAgents(allAgents: AgentWithId[]) {
  return async (query: string): Promise<AgentWithId[]> => {
    const q = query.toLowerCase();
    return allAgents.filter(
      (a) =>
        a.lastname?.toLowerCase().includes(q) ||
        a.firstname?.toLowerCase().includes(q) ||
        String(a.id).includes(q)
    );
  };
}

export const ListOfAgents = () => {
  const { agents, isLoading } = useAgents();
  const deleteAgentMutation = useDeleteAgent();

  const [selectedAgent, setSelectedAgent] = useState<AgentWithId | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Está seguro?",
      text: "¿Está seguro de que desea eliminar este agente?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      await deleteAgentMutation.mutateAsync(id);
    }
  };

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const allAgents = useMemo(() => agents ?? [], [agents]);

  const displayedAgents = useMemo(() => {
    if (selectedAgent) {
      return allAgents.filter((a) => a.id === selectedAgent.id);
    }
    if (searchQuery.length >= 1) {
      const q = searchQuery.toLowerCase();
      return allAgents.filter(
        (a) =>
          a.lastname?.toLowerCase().includes(q) ||
          a.firstname?.toLowerCase().includes(q) ||
          String(a.id).includes(q)
      );
    }
    return allAgents;
  }, [allAgents, selectedAgent, searchQuery]);

  const totalPages = Math.ceil(displayedAgents.length / itemsPerPage) || 1;
  const paginatedAgents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return displayedAgents.slice(start, start + itemsPerPage);
  }, [displayedAgents, currentPage, itemsPerPage]);

  const fetchItems = useCallback(
    (query: string) => buildFetchAgents(allAgents)(query),
    [allAgents]
  );

  const handleSelect = (agent: AgentWithId) => {
    setSelectedAgent(agent);
    setSearchQuery(`${agent.lastname}, ${agent.firstname}`);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value === "") setSelectedAgent(null);
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSelectedAgent(null);
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto px-4 py-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Información de Agentes
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Gestión y listado general del personal registrado
          </p>
        </div>

        <Link
          to="/agente/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer"
        >
          <FaPlus className="w-3.5 h-3.5" />
          <span>Nuevo Agente</span>
        </Link>
      </div>

      {/* ── Barra de búsqueda ───────────────────────────────────────── */}
      <div className="mb-4 flex items-center gap-2">
        <Autocomplete<AgentWithId>
          value={searchQuery}
          onChange={handleSearchChange}
          onSelect={handleSelect}
          fetchItems={fetchItems}
          placeholder="Buscar por apellido, nombre o ID…"
          debounceMs={200}
          minChars={1}
          className="flex-1"
          inputClassName="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
          renderItem={(agent, highlighted) => (
            <div
              className={`flex items-center gap-3 p-2 text-left ${
                highlighted ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-700"
              }`}
            >
              <span className="text-xs text-gray-400 w-8 shrink-0">
                #{agent.id}
              </span>
              <span>
                {agent.lastname}, {agent.firstname}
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
        <p className="mb-3 text-xs text-gray-500 text-left">
          {displayedAgents.length === 0
            ? "Sin resultados para la búsqueda."
            : `Mostrando ${displayedAgents.length} resultado${
                displayedAgents.length !== 1 ? "s" : ""
              }.`}
        </p>
      )}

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
                  Apellido y Nombre
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Dirección
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Teléfono
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Correo
                </th>
                <th scope="col" className="px-6 py-3.5 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {paginatedAgents.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    {searchQuery.length >= 1
                      ? "No se encontraron agentes con ese criterio."
                      : "No hay agentes registrados."}
                  </td>
                </tr>
              ) : (
                paginatedAgents.map((agent) => (
                  <tr
                    key={agent.id}
                    className="hover:bg-blue-50/40 transition-colors"
                  >
                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                      {agent.id}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-900 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{agent.lastname}</div>
                      <div className="text-gray-500 text-xs">{agent.firstname}</div>
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {agent.address || "-"}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {agent.phone || "-"}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {agent.email || "-"}
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-2 text-gray-600">
                        <Link
                          to={`/agente/edit/${agent.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Editar agente"
                        >
                          <LuFilePen size={18} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(agent.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Eliminar agente"
                        >
                          <LuTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={displayedAgents.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>
    </div>
  );
};
