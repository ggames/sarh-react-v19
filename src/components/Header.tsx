import { RootState } from "../features";
import { useAppSelector } from "../hooks/store";

const formatCapitalize = (text?: string | null): string => {
  if (!text) return "";
  return text.replace(/(^\w{1})|(\s+\w{1})/g, (letra) => letra.toUpperCase());
};

export const Header = () => {
  const { user } = useAppSelector((state: RootState) => state.auth);
  const { photoUrl } = useAppSelector((state: RootState) => state.users);

  const formattedName = formatCapitalize(user) || "Invitado";

  return (
    <header className="border-b border-gray-100 bg-white shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="text-base font-bold text-gray-800">
            <span className="font-light text-gray-500">Buenos días, </span>
            {formattedName}
          </div>

          <div className="flex items-center gap-3">
            {photoUrl ? (
              <img
                className="h-9 w-9 rounded-full object-cover border border-gray-200"
                src={photoUrl}
                alt="Foto de perfil"
              />
            ) : (
              <div
                className="h-9 w-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold text-sm border border-blue-200"
                aria-label="Avatar de usuario"
              >
                {user ? user.charAt(0).toUpperCase() : "U"}
              </div>
            )}
            <div className="text-sm font-medium text-gray-700">
              {formatCapitalize(user)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
