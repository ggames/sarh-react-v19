import { useEffect, useState, useMemo, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { Link } from "react-router-dom";
import { FaPlus } from "react-icons/fa";
import { fetchAllUsers, deleteUser } from "../../features/user/userThunk";
import { LuFilePen, LuTrash2 } from "react-icons/lu";
import { UserResponse } from "@/models/user";
import Autocomplete from "@/components/Autocomplete";
import { AsyncView } from "@/components/ui/AsyncView";
import { fromLegacyAsync } from "@/types/AsyncState";
import { Button } from '../../components/ui/Button';

import Swal from "sweetalert2";
import { Pagination } from "../../components/ui/Pagination";

export function ListOfUsers() {
  const { users, loading, error } = useAppSelector((state) => state.users);
  const dispatch = useAppDispatch();
  const listState = fromLegacyAsync(users, loading, error);

  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Está seguro?",
      text: "¿Está seguro de que desea eliminar este usuario?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      await dispatch(deleteUser(id));
    }
  };

  const allUsers: UserResponse[] = useMemo(() => (Array.isArray(users) ? users : []), [users]);

  const displayedUsers = useMemo(() => {
    if (selectedUser) {
      return allUsers.filter((u) => u.id === selectedUser.id);
    }
    if (searchQuery.length >= 1) {
      const q = searchQuery.toLowerCase();
      return allUsers.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          String(u.id).includes(q)
      );
    }
    return allUsers;
  }, [allUsers, selectedUser, searchQuery]);

  const totalPages = Math.ceil(displayedUsers.length / itemsPerPage) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return displayedUsers.slice(start, start + itemsPerPage);
  }, [displayedUsers, currentPage, itemsPerPage]);

  const fetchUsers = useCallback(
    async (query: string): Promise<UserResponse[]> => {
      const q = query.toLowerCase();
      return allUsers.filter(
        (user) =>
          user.username.toLowerCase().includes(q) ||
          user.email.toLowerCase().includes(q) ||
          String(user.id).includes(q)
      );
    },
    [allUsers]
  );

  const handleSelectUser = (user: UserResponse | null) => {
    setSelectedUser(user);
    setSearchQuery(user ? `${user.username} (${user.email})` : "");
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value === "") setSelectedUser(null);
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSelectedUser(null);
    setCurrentPage(1);
  };

  useEffect(() => {
    dispatch(fetchAllUsers());
  }, [dispatch]);

  return (
    <div className="container max-w-6xl mx-auto px-4 py-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Información de Usuarios
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Administración de cuentas y roles del sistema
          </p>
        </div>

        <Link
          to="/register/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer"
        >
          <FaPlus className="w-3.5 h-3.5" />
          <span>Nuevo Usuario</span>
        </Link>
      </div>

      {/* ── Barra de búsqueda ───────────────────────────────────────── */}
      <div className="mb-4 flex items-center gap-2">
        <Autocomplete<UserResponse>
          value={searchQuery}
          onChange={handleSearchChange}
          onSelect={handleSelectUser}
          fetchItems={fetchUsers}
          placeholder="Buscar por usuario, email o ID…"
          debounceMs={200}
          minChars={1}
          className="flex-1"
          inputClassName="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
          renderItem={(user, highlighted) => (
            <div
              className={`p-2 text-left ${
                highlighted ? "bg-blue-100 text-blue-700" : "text-gray-700"
              }`}
            >
              <span className="font-medium">{user.username}</span>{" "}
              <span className="text-xs text-gray-500">({user.email})</span>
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
          {displayedUsers.length === 0
            ? "Sin resultados para la búsqueda."
            : `Mostrando ${displayedUsers.length} resultado${
                displayedUsers.length !== 1 ? "s" : ""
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
                  Usuario
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Email
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Roles
                </th>
                <th scope="col" className="px-6 py-3.5 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white text-left">
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                      {user.id}
                    </td>

                    <td className="px-6 py-4 text-left text-sm font-medium text-gray-900 whitespace-nowrap">
                      {user.username}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      {user.email}
                    </td>

                    <td className="px-6 py-4 text-left text-sm text-gray-700 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(user.roles) && user.roles.length > 0
                          ? user.roles.map((r) => (
                              <span
                                key={r.id}
                                className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 font-medium border border-blue-100"
                              >
                                {r.roleEnum.replace("ROLE_", "")}
                              </span>
                            ))
                          : "Sin roles"}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-2 text-gray-600">
                        <Link
                          to={`/register/edit/${user.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Editar usuario"
                        >
                          <LuFilePen size={18} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(user.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Eliminar usuario"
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
                      ? "No se encontraron usuarios con ese criterio."
                      : "No hay usuarios registrados."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={displayedUsers.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>
        )}
      </AsyncView>
    </div>
  );
}
