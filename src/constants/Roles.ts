// Roles usados en el token JWT / autoridades de Spring Security.
export const Roles = {
  ROLE_USER: 'ROLE_USER',
  ROLE_ADMIN: 'ROLE_ADMIN',
  ROLE_ONLY_CONSULT: 'ROLE_ONLY_CONSULT',
} as const;

// Roles que espera la API al crear/actualizar usuarios (RoleEnum del backend).
// El catálogo /role/all devuelve estos valores sin el prefijo ROLE_.
export const ApiRoles = {
  USER: 'USER',
  ADMIN: 'ADMIN',
  ONLY_CONSULT: 'ONLY_CONSULT',
} as const;

export type ApiRole = (typeof ApiRoles)[keyof typeof ApiRoles];

export const toApiRole = (value: string): ApiRole | '' => {
  const normalized = value.startsWith('ROLE_') ? value.slice(5) : value;
  return normalized in ApiRoles ? (normalized as ApiRole) : '';
};
