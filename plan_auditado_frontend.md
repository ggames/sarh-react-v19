# Auditoría técnica y plan de refactorización — SARH React

**Fecha:** 2026-11-25
**Alcance:** `/home/ggames/Documentos/sarh-react-v18-main`
**Rol:** Arquitecto de Software Senior / Auditor de Código Frontend
**Tipo de revisión:** solo lectura; no se modificó código fuente durante la auditoría.

## Verificación ejecutada

| Comando | Resultado |
|---|---|
| `npm test -- --reporter=dot` | 8 archivos / **28 tests en verde** |
| `npx tsc --noEmit -p tsconfig.app.json` | **Sin errores** (`strict: true` en `tsconfig.app.json:24`) |
| `npx eslint src --format json` | **81 errores / 3 warnings** (79 × `no-explicit-any`, 1 `@ts-ignore`, 1 `exhaustive-deps`, 1 `no-empty`, 2 reglas sin ID) |
| `git status --short` | ~60 archivos modificados sin commitear; gran parte de la nueva arquitectura está *untracked* |
| `git ls-files .env` | `.env` está **versionado** con `VITE_API_URL=http://localhost:8080` |

`package.json:6-13` no define scripts `lint` ni `typecheck`, por lo que la deuda de tipos no falla CI.

---

## Resumen ejecutivo

El frontend es un **MVP en producción con refactorizaciones parciales y convivencia de tres paradigmas de datos**: Redux Toolkit (13 slices/thunks), TanStack Query (un solo hook) y Axios directo en vistas. La base técnica no es desdeñable —React 19, TypeScript `strict`, store tipado, lazy routes, `ErrorBoundary`, interceptor con CSRF y refresh *single-flight*, token en memoria, validación Zod en varios formularios y 28 tests en verde—, pero los límites entre capas son porosos y la documentación no coincide con el código (`ARCHITECTURE.md:16-24`).

Madurez estimada: **4/10**. Compila y funciona, pero la deuda arquitectural, la inconsistencia de estados y la baja cobertura de flujos críticos lo sitúan en fase "funciona, pero no es mantenible ni auditable sin intervención".

Fortalezas verificadas:

- `src/features/index.ts:17-37`: store tipado con `AppStore`, `RootState` y `AppDispatch`; hooks tipados en `src/hooks/store.ts:8-9`.
- `src/api/api.axios.ts:106-162`: `refreshPromise` evita tormenta de refrescos concurrentes; reintento único de CSRF en `:108-122`.
- `src/utilities/tokenStorage.ts:1`: access token en memoria, con purga de claves legacy en `:14-26`.
- `src/App.tsx:31-55` y `routeConfig.ts:10-47`: lazy loading por ruta.
- `src/components/ErrorBoundary.tsx:14-61`: boundary raíz y en `Layout.tsx:17`.
- `src/utilities/passwordValidator.ts:1-15` y varios esquemas Zod en formularios.

Debilidades sistémicas: vistas que saltan la capa de servicios, reducers con I/O, ciclo `slice ↔ thunk`,God components de 707 y 616 líneas, errores convertidos a texto y luego ignorados, cero cancelación de peticiones, autorización solo en UI y tests que no ejercen la red.

---

## Matriz de evaluación

| Pilar | Puntaje | Estado | Justificación |
|---|---:|---|---|
| 1. Arquitectura y diseño | **4/10** | Mejorable | Estructura `features/`, `services/`, `hooks/`, `api/` correcta en papel (`ARCHITECTURE.md:4-13`), pero `Home.tsx:141-169` llama a Axios directamente, `authSlice.ts:49,61,71,80` hace I/O en reducers, existe ciclo `userSlice.ts:5` ↔ `userThunk.ts:3`, y 3 flujos de autenticación compiten. |
| 2. Calidad y SOLID | **3/10** | Crítico | `PlantPositionCreate.tsx` (707 líneas) y `Home.tsx` (616) son *God components*; enum duplicado como literal (`PlantPositionCreate.tsx:71-76` vs `PlantStatus.ts:2-7`), regla de negocio repetida 3 veces (`:472-474`, `:563-566`), 79 `any`, hooks muertos y endpoints de servicios inconsistentes (`agentService.ts:3-5` vs `/agent/all`). |
| 3. Errores y consistencia de estado | **4/10** | Mejorable | `createAsyncThunkSafe.ts` nunca se importa; `normalizeApiError` solo se usa en `authThunk.ts`; los thunks rechazan con `string` pero las páginas esperan `Error` (`PlantPositionCreate.tsx:138-143`); listas muestran "vacío" ante fallo (`ListOfUsers.tsx:16,193-201`); cero `signal`/`condition` en thunks y caché React Query sin invalidación. |
| 4. Seguridad, auth y validación | **5/10** | Mejorable | Token en memoria y `refreshPromise` son puntos fuertes, pero los roles se toman de un `CustomEvent` sin validar (`api.axios.ts:137-148`, `AuthBootstrap.tsx:21-24`), hay 3 logouts, CSP permisiva (`index.html:7`), `.env` versionado con HTTP (`.env:2`), y registro sin validación real (`RegisterForm.tsx:80-85,124-130`). |
| 5. Rendimiento y consumo de datos | **5/10** | Mejorable | Lazy routes y `Promise.allSettled` ayudan, pero `/agent/all?size=1000` (`useAgent.ts:11`), paginación cliente, debounce sin abort (`plant-report.tsx:56-62`), `VirtualizedTable` roto/sin uso (`VirtualizedTable.tsx:3-14`) y chunk de SweetAlert de ~77 KB en listados. |
| 6. Testabilidad | **3/10** | Crítico | 28 tests verdes, pero `handlers.ts:1` está vacío, `setup.ts:28` silencia `console.error`, hay **0 tests** de rutas protegidas, interceptores, formularios reales ni debounce; `test:ci` usa cobertura sin provider y conviven dos configs de Vitest (`vitest.config.cjs` y `vitest.config.ts`). |

---

## Hallazgos clave y deuda técnica (priorizada)

### P0 — Corregir antes de seguir creciendo

1. **[Crítica] Escalado de privilegios en UI por evento DOM no validado.** `src/api/api.axios.ts:137-148` publica `roles` desde la respuesta en `window.dispatchEvent('auth:refreshed')`; `src/components/AuthBootstrap.tsx:21-24` copia `detail` sin validar y `src/features/user/authSlice.ts:63-71` lo acepta como roles. Cualquier script inyectado puede despachar `roles: ['ROLE_ADMIN']` y desbloquear `RequireAuth.tsx:24`.

2. **[Crítica] Reducers no puros.** `src/features/user/authSlice.ts:49,61,71,80` y `src/features/user/userSlice.ts:22,38-40` leen/escriben `localStorage` y storage de tokens dentro de reducers. Rompe previsibilidad, time-travel y hace dependiente el dominio del navegador.

3. **[Alta] Dependencia circular.** `src/features/user/userSlice.ts:5` importa thunks; `src/features/user/userThunk.ts:3` importa acciones del slice y además despacha desde el thunk (`:20,27`). Inicialización frágil ante reordenación de módulos.

4. **[Alta] God component + error de dominio funcional.** `src/pages/plant/PlantPositionCreate.tsx:107-707` concentra pestañas, tablas, validación, transformación, fetch y navegación. El esquema en `:71-76` usa `"ACTIVO"`, pero `src/constants/PlantStatus.ts:2-7` define `'Activo'`; el cast `data.currentStatus as PlantStatus` en `:129` **envía el valor incorrecto al backend**. Lo mismo aplica a `CharacterPlant` (`:70` vs `src/constants/CharacterPlant.ts:2-5`).

5. **[Alta] Errores silenciosos y contrato de error roto.** Los thunks rechazan con texto (`String(error)` en `agentThunk.ts:16-18`, `userThunk.ts:46`), pero las páginas comprueban `instanceof Error` (`PlantPositionCreate.tsx:138-143`, `PlantPositionUpdate.tsx:122-126`, `OrganizationalSubunit.tsx:99-103`). Resultado: mensaje genérico o silencio total. Las listas ignoran `error` del store (`ListOfUsers.tsx:16,193-201`) y muestran "sin registros" cuando la request falló.

6. **[Alta] Race conditions sin cancelación.** `PlantPositionUpdate.tsx:67-74` lanza 3 cargas dependientes y `:77-102` sobrescribe el formulario cada vez que llega `plantHistory`, sin incluir `setValues` en dependencias (confirmado por ESLint). `plant-report.tsx:56-62` hace debounce de 500 ms sin abortar; `Autocomplete.tsx:116` tiene comentario explícito `/* do not abort here */`; ningún thunk usa `signal` ni `condition`.

7. **[Alta] Sesión con 4 fuentes de verdad y logout incompleto.** `Login.tsx:28-29` (thunk), `useAuthSession.ts:13-23` (login propio), `useAuth.ts:12-15` (solo dispatch), `useLogout.ts:11-17` (API con `catch {}`) y `tokenStorage.ts:1` (variable de módulo). Dos caminos no revocan la cookie del servidor. Además `ARCHITECTURE.md:24` afirma "HttpOnly (js-cookie)", imposible desde JS y no cierto en el código; `js-cookie` no tiene imports reales en `src`.

8. **[Alta] Transporte y CSP inseguros.** `.env:2` y `HEAD:.env` fijan `VITE_API_URL=http://localhost:8080` y el archivo está versionado; `index.html:7` permite `connect-src https:` a **cualquier** dominio; `vercel.json:1-8` no añade cabeceras de seguridad. `Authorization: Bearer` podría viajar sin TLS si se despliega tal cual.

9. **[Alta] Validación en bordes insuficiente.** `RegisterForm.tsx:80-85` solo compara contraseñas, `:124-130` construye el payload sin `validatePassword` ni validar email/roles, `:231` acepta cualquier archivo; `passwordValidator.ts:2-15` admite `Abcdefg1`; `Point.tsx:27-31` acepta `1e309` (`Infinity`) porque solo comprueba `isNaN` y `> 0`.

### P1 — Impacto alto en mantenibilidad y rendimiento

10. **[Alta] Caché duplicada y datos stale.** `main.tsx:13-20` configura React Query, pero solo `useAgent.ts:8-14` lo usa; el mismo agente se muta en Redux (`agentSlice.ts:66-71`) y se refetchea manualmente (`ListOfAgents.tsx:48-51`). No hay `invalidateQueries` en todo el repo. `useAgent.ts:11` pide 1000 registros para paginar en cliente (`:78-81`).

11. **[Alta] UI acoplada a transporte y notificaciones en capa de datos.** `Home.tsx:141-169` usa `axiosWithAuth` directamente saltándose services/thunks. `toast.*` aparece en servicios (`userService.ts:37-60,74,112`), thunks (`agentThunk.ts:66,111`, `positionThunk.ts:108-168`) y utilidades (`createAsyncThunkSafe.ts:39`), con toasts duplicados en la página (`Agent.tsx:166-167`).

12. **[Alta] Virtualización inexistente.** `src/components/ui/VirtualizedTable.tsx:3-14` define un `Row` vacío y `rowProps={{}}`; `PointsTable.tsx:257-379` renderiza una tabla normal pese al nombre "Virtualized". `react-window` está instalado pero no aporta valor.

13. **[Media-Alta] Refresh fragilidad.** `api.axios.ts:151-155` hace logout global ante cualquier fallo de refresh (incluido un timeout de red) y `:206-208` rechaza la petición original con el error del refresh, enmascarando el 401 real. Ningún client define `timeout` (`:48-51,84-102`).

14. **[Media-Alta] ErrorBoundary con cobertura parcial y detalle expuesto.** `main.tsx:24` y `Layout.tsx:17` cubren raíz/layout, pero las rutas públicas (`App.tsx:49-53`) solo dependen de la raíz. `ErrorBoundary.tsx:45-47` muestra `error.message` también en producción y `:30-33` fuerza `reload()` descartando estado.

15. **[Media] Duplicación de enrutado y autorización.** `App.tsx:49-53` declara `/login`, `/unauthorized` y `*` ya presentes en `routeConfig.ts:63-64,97` (las segundas son inalcanzables). `sidebar.config.ts:24-207`, `useSidebarItems.ts:16-22` y `routeConfig.ts:66-94` repiten listas de roles; `useSidebarItems.ts:14` imprime roles en consola en cada render y `:8` admite que no deduplica "para que coincida con los tests".

16. **[Media] Código muerto y deuda de tipos.** `createAsyncThunkSafe.ts`, `useForm.ts`, `useGenericForm.ts`, `useAgentForm.ts`, `crypto.ts`/`secureCrypto.ts` y la mayoría de `services/*.ts` no tienen consumidores reales; `secureCrypto.ts:21` devuelve `{} as CryptoKey`; `crypto.ts:4,14` usa `VITE_CRYPTO_KEY` con XOR reversible. 81 errores de ESLint y ausencia de script `lint`.

17. **[Media] Tests que no protegen lo crítico.** `handlers.ts:1` vacío con `onUnhandledRequest: 'warn'` (`setup.ts:23`); `setup.ts:28` silencia errores de React; `vitest.config.cjs:15-16` solo incluye `src/tests/**` y `src/hooks/**`; `package.json:11` usa `--coverage` sin `@vitest/coverage-v8`. Los tests de `useAgentForm`/`useAuthSession` apuntan a hooks que producción no usa; 0 tests de `RequireAuth`, interceptores y formularios reales.

---

## Plan de refactorización accionable

Estrategia *strangler*: mantener el comportamiento actual mientras se migran módulos de uno en uno, con tests de caracterización antes de cada cambio.

### 1. Validar credenciales en el borde y eliminar confianza ciega en eventos

```ts
// src/api/authCredentials.ts
import { z } from 'zod';

export const credentialsSchema = z.object({
  accessToken: z.string().min(1),
  user: z.string().optional(),
  roles: z.array(z.enum(['ROLE_ADMIN', 'ROLE_USER', 'ROLE_ONLY_CONSULT'])).default([]),
});
export type Credentials = z.infer<typeof credentialsSchema>;
```

```ts
// src/api/api.axios.ts:131-148
const credentials = credentialsSchema.parse({
  accessToken: response.data?.accessToken ?? response.data?.token,
  user: response.data?.user ?? response.data?.username,
  roles: response.data?.roles,
});
setTokens({ accessToken: credentials.accessToken });
window.dispatchEvent(new CustomEvent('auth:refreshed', { detail: credentials }));
```

```tsx
// src/components/AuthBootstrap.tsx:21-24
const handleRefreshed = (event: Event) => {
  const parsed = credentialsSchema.safeParse((event as CustomEvent).detail);
  if (parsed.success) dispatch(credentialsUpdated(parsed.data));
  else void dispatch(logoutSession());
};
```

### 2. Un único logout con `try/finally` y limpieza de caché

```ts
export const logoutSession = createAsyncThunk('auth/logoutSession', async (_, { dispatch }) => {
  try {
    await axiosWithAuth.post('/auth/logout', undefined, { timeout: 5000 });
  } finally {
    dispatch(localLogout());
    queryClient.clear();
    window.dispatchEvent(new CustomEvent('auth:logout'));
  }
});
```

Eliminar `useAuth.ts`, `useAuthSession.ts` y el `catch {}` de `useLogout.ts:14`; `Sidebar.tsx` pasa a despachar `logoutSession`. Corregir `ARCHITECTURE.md:24`: HttpOnly lo define el backend con `Set-Cookie`, nunca `js-cookie`.

### 3. Reducers puros mediante listener middleware

```ts
const authListener = createListenerMiddleware();
authListener.startListening({
  matcher: isAnyOf(loginSuccess, credentialsUpdated, updateAccessToken),
  effect: ({ payload }) => setTokens({ accessToken: payload.accessToken }),
});
authListener.startListening({
  actionCreator: logout,
  effect: () => clearTokens(),
});
```

### 4. Romper el ciclo `userSlice` ↔ `userThunk`

Extraer `src/features/user/userActions.ts` con `createAction` para `setUserData`/`setUserPhoto`; el thunk importa acciones, nunca el slice, y el slice solo registra `extraReducers`. `loadUserSession` pasa a `src/features/user/sessionThunk.ts`.

### 5. Un solo esquema de dominio para el formulario de planta

```ts
import { PlantStatus } from '@/constants/PlantStatus';
import { CharacterPlant } from '@/constants/CharacterPlant';

const plantPositionSchema = z.object({
  characterplantID: z.nativeEnum(CharacterPlant),
  currentStatusID: z.nativeEnum(PlantStatus),
  dateFrom: z.string().date(),
  dateTo: z.string().optional(),
}).refine(v => !v.dateTo || v.dateTo >= v.dateFrom, {
  path: ['dateTo'], message: 'La fecha de fin no puede ser anterior al inicio',
});
```

Extraer `computeAvailablePoints(position)` a `src/domain/plant/plantPricing.ts` y usarla en los 3 puntos donde hoy se repite `Math.floor(pointsAvailable * amountPoint / 100)`. Dividir `PlantPositionCreate.tsx` en `PersonalDataTab`, `PositionTab`, `PlantDataTab` y un hook `usePlantPositionForm`.

### 6. Error normalizado una sola vez y `AsyncState` discriminado por operación

```ts
export type ApiErrorInfo = { status?: number; message: string };
const PUBLIC: Record<number, string> = {
  400: 'Datos inválidos', 401: 'Sesión expirada',
  403: 'Sin permisos', 404: 'No encontrado', 500: 'Error del servidor',
};

export const normalizeApiError = (error: unknown): ApiErrorInfo => {
  if (!axios.isAxiosError(error)) return { message: 'No se pudo completar la operación' };
  return {
    status: error.response?.status,
    message: PUBLIC[error.response?.status ?? 0] ?? 'No se pudo completar la operación',
  };
};

export const safeThunk = <R, A>(type: string, fn: (arg: A, api: GetThunkAPI<{ rejectValue: ApiErrorInfo }>) => Promise<R>) =>
  createAsyncThunk<R, A, { rejectValue: ApiErrorInfo }>(type, async (arg, api) => {
    try { return await fn(arg, api); }
    catch (error) { return api.rejectWithValue(normalizeApiError(error)); }
  });
```

```ts
type OperationState<T> =
  | { status: 'idle' }
  | { status: 'loading'; requestId: string }
  | { status: 'success'; data: T; requestId: string }
  | { status: 'error'; error: ApiErrorInfo; requestId: string };
```

Sustituir el `loading` global de `plantSlice.ts:27-88` y `pointSlice.ts:44-125` por un mapa `operations[thunkKey]`; las páginas leen `status === 'error'` y renderizan un `ErrorState` con reintento en lugar de "lista vacía".

### 7. Cancelación y versión de request

```ts
const fetchPlant = safeThunk<Plant, number>('plant/fetchById', async (id, { signal }) => {
  const { data } = await axiosWithAuth.get(`/plant/${id}`, { signal });
  return data;
});
```

```tsx
useEffect(() => {
  const ac = new AbortController();
  const timer = setTimeout(() => dispatch(searchPlantReport({ filter, signal: ac.signal })), 300);
  return () => { clearTimeout(timer); ac.abort(); };
}, [filter, dispatch]);
```

En el reducer, aceptar `fulfilled` solo si `action.meta.requestId === state.operations[key].requestId`. Añadir `setValues` a dependencias en `PlantPositionUpdate.tsx:102` o usar un `useRef` para no sobrescribir ediciones del usuario.

### 8. Una sola capa de datos: TanStack Query para lecturas

```ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, gcTime: 5 * 60_000, retry: 1, refetchOnWindowFocus: false },
  },
});

const usePlants = (filter: PlantFilter) =>
  useQuery({
    queryKey: ['plants', filter],
    queryFn: ({ signal }) => api.get('/plant/search', { params: filter, signal }).then(r => r.data),
  });

const useUpdatePoint = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AmountPoint) => api.put('/point/parity', body),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['points'] });
      toast.success('Puntos actualizados');
    },
    onError: (e: ApiErrorInfo) => toast.error(e.message),
  });
};
```

Migrar primero `useAgent.ts` y `agentThunk` (query key `['agents', { page, size }]`), luego listados. Eliminar `/agent/all?size=1000` en favor de paginación server-side y borrar `QueryClientProvider` **o** los thunks, nunca dejar ambos.

### 9. Arreglar o eliminar la virtualización y el bundle

Implementar `VirtualizedTable` con `rowComponent` tipado y `rowProps={{ data }}`, y usarla en `PointsTable.tsx`; lazy-import de un helper `confirm()` compartido para Sweetalert; servir solo `.woff2`. Eliminar dependencias sin uso (`@headlessui/react`, `lucide`, `react-infinite-scroll-component`) y el `console.log` de `useSidebarItems.ts:14`.

### 10. Fallar cerrado en producción y CSP real

```ts
const base = import.meta.env.VITE_API_URL;
if (import.meta.env.PROD && (!base || new URL(base).protocol !== 'https:')) {
  throw new Error('[SARH] VITE_API_URL debe ser HTTPS en producción');
}
```

```json
// vercel.json
{
  "headers": [{
    "source": "/(.*)",
    "headers": [
      { "key": "Content-Security-Policy", "value": "default-src 'self'; connect-src 'self' https://api.tu-dominio.com; img-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'; upgrade-insecure-requests" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "no-referrer" }
    ]
  }]
}
```

Quitar `.env` del repositorio, añadir `.env*` a `.gitignore` y dejar solo `.env.example`. Eliminar `crypto.ts`/`secureCrypto.ts` o reemplazarlos por `crypto.subtle` con clave no extraíble; nunca `VITE_CRYPTO_KEY`.

### 11. Validación compartida en formularios

```ts
const registerSchema = z.object({
  username: z.string().trim().min(3).max(64).regex(/^[A-Za-z0-9_.-]+$/),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128).regex(/[A-Z]/).regex(/[a-z]/).regex(/\d/).regex(/[^A-Za-z0-9]/),
  confirmPassword: z.string(),
  roles: z.array(z.enum(['ROLE_ADMIN', 'ROLE_USER', 'ROLE_ONLY_CONSULT'])).min(1),
}).refine(v => v.password === v.confirmPassword, { path: ['confirmPassword'] });

const percentageSchema = z.object({ percentage: z.number().finite().min(0.01).max(100) });
```

### 12. Test de ruta protegida

```tsx
it('redirige a /unauthorized si el rol no está permitido', () => {
  render(
    <Provider store={makeStore(['ROLE_USER'])}>
      <MemoryRouter initialEntries={['/usuarios']}>
        <Routes>
          <Route path="/usuarios" element={
            <RequireAuth allowedRoles={['ROLE_ADMIN']}><div>Privado</div></RequireAuth>
          } />
          <Route path="/unauthorized" element={<div>Sin acceso</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  expect(screen.getByText('Sin acceso')).toBeInTheDocument();
  expect(screen.queryByText('Privado')).not.toBeInTheDocument();
});
```

### 13. Desacoplar notificaciones de la capa de datos

Hoy `toast.*` vive en servicios (`src/services/userService.ts:37-60,74,112`), thunks (`src/features/plant/plantPositionThunk.ts:89-98`, `src/features/agent/agentThunk.ts:66,111`) y utils (`src/utils/createAsyncThunkSafe.ts:39`), además de repetirse en la vista. Se reemplaza por un middleware que reacciona a acciones terminadas:

```ts
// src/store/notificationMiddleware.ts
import { createListenerMiddleware, isRejectedWithValue, isFulfilled } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

const SILENT = new Set(['auth/bootstrap', 'user/fetchAllUsers']);
const SUCCESS: Record<string, string> = {
  'plant/add': 'Planta de cargo creada con éxito',
  'plant/update/': 'Planta de cargo actualizada con éxito',
  'plant/delete': 'Designación eliminada con éxito',
};

export const notificationMiddleware = createListenerMiddleware();

notificationMiddleware.startListening({
  predicate: (action) => isRejectedWithValue(action) && !SILENT.has(String(action.type)),
  effect: (action) => {
    const payload = action.payload as { message?: string } | string | undefined;
    const message = typeof payload === 'string'
      ? payload
      : payload?.message ?? 'No se pudo completar la operación';
    toast.error(message);
  },
});

notificationMiddleware.startListening({
  predicate: (action) => isFulfilled(action) && Boolean(SUCCESS[String(action.type)]),
  effect: (action) => toast.success(SUCCESS[String(action.type)]),
});
```

```ts
// src/features/index.ts:17-33
middleware: (getDefaultMiddleware) =>
  getDefaultMiddleware().prepend(
    notificationMiddleware.middleware,
    authListener.middleware,
  ),
```

Después se eliminan literalmente las llamadas a `toast` en `services/**`, `features/**/*Thunk.ts` y `utils/createAsyncThunkSafe.ts`. El toast de la página (`PlantPositionCreate.tsx:136`, `Agent.tsx:166-167`) se borra para evitar duplicados. El mensaje de error pasa a ser siempre `ApiErrorInfo`, nunca `String(error)`.

### 14. Estados de carga/vacío/error reutilizables

`src/types/AsyncState.ts:8-12` existe pero no se usa. Se convierte en el contrato de todas las listas:

```ts
// src/types/AsyncState.ts
export type ApiErrorInfo = { status?: number; message: string };

export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading'; requestId: string }
  | { status: 'success'; data: T; requestId: string }
  | { status: 'error'; error: ApiErrorInfo; requestId: string };
```

```tsx
// src/components/ui/AsyncView.tsx
type Props<T> = {
  state: AsyncState<T>;
  emptyText?: string;
  onRetry?: () => void;
  children: (data: T) => React.ReactNode;
};

export function AsyncView<T>({ state, emptyText = 'No hay registros', onRetry, children }: Props<T>) {
  if (state.status === 'loading' || state.status === 'idle') return <Spinner />;

  if (state.status === 'error') {
    return (
      <div role="alert" className="py-12 text-center text-red-600">
        <p>{state.error.message}</p>
        {onRetry && <button onClick={onRetry} className="underline">Reintentar</button>}
      </div>
    );
  }

  if (Array.isArray(state.data) && state.data.length === 0) {
    return <p className="py-12 text-center text-gray-500">{emptyText}</p>;
  }

  return <>{children(state.data)}</>;
}
```

Aplicación en `ListOfUsers.tsx:16,193-201`:

```tsx
const state = useAppSelector((s) => s.users.listState);
<AsyncView state={state} onRetry={() => dispatch(fetchAllUsers())}>
  {(users) => <UserTable users={users} />}
</AsyncView>
```

El cambio clave es semántico: `error` deja de ser un campo decorativo del slice y pasa a ser una rama del estado. `plantSlice.ts:39-49` ya no podrá olvidar limpiar `error` en `pending` porque `loading` y `error` son mutuamente excluyentes por diseño.

### 15. Debounce con abort real (hook reutilizable)

Sustituye el patrón de `src/pages/plant-report/plant-report.tsx:56-62` y corrige el comentario de `src/components/Autocomplete.tsx:116`:

```ts
// src/hooks/useAbortableDebounce.ts
import { useEffect, useRef } from 'react';

export function useAbortableDebounce(
  value: unknown,
  delay: number,
  run: (value: unknown, signal: AbortSignal) => void,
) {
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;

    const timer = setTimeout(() => run(value, ac.signal), delay);
    return () => { clearTimeout(timer); ac.abort(); };
  }, [value, delay, run]);
}
```

```ts
const runSearch = useCallback(
  (filter: PlantFilter, signal: AbortSignal) => {
    void dispatch(searchPlantReport({ filter, signal }));
  },
  [dispatch],
);
useAbortableDebounce(search, 300, runSearch);
```

```ts
export const searchPlantReport = createAsyncThunk<
  PlantOfPositionDto[], { filter: PlantFilter; signal?: AbortSignal },
  { rejectValue: ApiErrorInfo }
>('plantReport/search', async ({ filter, signal }, { rejectWithValue }) => {
  try {
    const { data } = await axiosWithAuth.post('/plant/search', filter, { signal });
    return data;
  } catch (error) {
    return rejectWithValue(normalizeApiError(error));
  }
});
```

Efectos colaterales: (a) la respuesta vieja ya no sobrescribe la nueva, (b) al desmontar no queda petición en vuelo, (c) `plantReportSlice.ts:27-34` debe invalidar `data` en `rejected` para no mostrar resultados obsoletos como válidos.

### 16. Virtualización real y paginación con una sola API

`src/components/ui/VirtualizedTable.tsx:3-14` se reescribe y se usa en `PointsTable.tsx:257-379`:

```tsx
import { List, type RowComponentProps } from 'react-window';

type RowData<T> = { rows: T[]; renderRow: (row: T) => React.ReactNode };

function Row<T>({ index, style, rows, renderRow }: RowComponentProps<RowData<T>>) {
  return <div style={style} data-testid="virtual-row">{renderRow(rows[index])}</div>;
}

export function VirtualizedTable<T>({
  rows,
  renderRow,
  height = 400,
  rowHeight = 48,
}: {
  rows: T[];
  renderRow: (row: T) => React.ReactNode;
  height?: number;
  rowHeight?: number;
}) {
  return (
    <List<RowData<T>>
      rowComponent={Row}
      rowProps={{ rows, renderRow }}
      rowCount={rows.length}
      rowHeight={rowHeight}
      style={{ height, width: '100%' }}
    />
  );
}
```

`src/components/ui/Pagination.tsx:9-13` se deja con una sola forma de nombrar las props:

```ts
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
}
```

Los callers se actualizan en la misma PR (`itemsPerPage` → `pageSize`, `onItemsPerPageChange` → `onPageSizeChange`) y se elimina el shim de `:28-29`. Objetivo: `page`/`size` viajen al backend (`/agent/all?page=0&size=1000` en `useAgent.ts:11` → `size=20`) y la paginación local desaparezca.

### 17. Una sola fuente de rutas y navegación

`App.tsx:49-53` duplica lo que ya está en `routeConfig.ts:63-64,97`. Se unifica metadata + autorización + sidebar:

```ts
export interface AppRoute {
  path: string;
  element: React.LazyExoticComponent<React.ComponentType<any>>;
  allowedRoles?: string[];
  layout?: boolean;
  navLabel?: string;
  icon?: React.ReactNode;
}

export const routes: AppRoute[] = [
  { path: '/login', element: Login },
  { path: '/unauthorized', element: Unauthorized },
  { path: '/', element: Home, allowedRoles: ALL_ROLES, layout: true, navLabel: 'Inicio' },
  { path: '/usuarios', element: ListOfUsers, allowedRoles: [Roles.ROLE_ADMIN], layout: true, navLabel: 'Usuarios' },
  { path: '*', element: PageNotFound },
];
```

```tsx
// src/App.tsx:31-55
{routes.map((route) => {
  let element = <route.element />;
  if (route.layout) element = <Layout>{element}</Layout>;
  if (route.allowedRoles) {
    element = <RequireAuth allowedRoles={route.allowedRoles}>{element}</RequireAuth>;
  }
  return (
    <Route
      key={route.path}
      path={route.path}
      element={<ErrorBoundary fallbackTitle={`Error en ${route.path}`}>{element}</ErrorBoundary>}
    />
  );
})}
```

```ts
// src/hooks/useSidebarItems.ts
export const useSidebarItems = (): AppRoute[] => {
  const roles = useAppSelector((s) => s.auth.roles);
  return useMemo(
    () => routes.filter((r) =>
      r.navLabel && (!r.allowedRoles || r.allowedRoles.some((x) => roles.includes(x)))
    ),
    [roles],
  );
};
```

Esto elimina `sidebar.config.ts:24-207`, el `console.log` de `useSidebarItems.ts:14`, el comentario "para que coincida con las expectativas de los tests" de `:8` y el link muerto `/settings`. `RequireAuth.tsx:10` además debe dejar de usar el `loading` global compartido con `resetPasswordThunk`/`changePasswordThunk` (`authSlice.ts:139-164`): se crea `auth.status: 'bootstrapping' | 'authenticated' | 'anonymous'` separado.

### 18. Tests de red con MSW en lugar de mocks de módulo

`src/tests/mocks/handlers.ts:1` está vacío. Poblarlo permite probar interceptores y flujos reales sin tocar código de producción:

```ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('*/auth/csrf', () =>
    HttpResponse.json(null, { headers: { 'X-XSRF-TOKEN': 'csrf-test' } })),

  http.post('*/auth/refresh', () =>
    HttpResponse.json({
      accessToken: 'token.de.prueba',
      user: 'admin',
      roles: ['ROLE_ADMIN'],
    })),

  http.get('*/agent/all', ({ request }) => {
    const page = new URL(request.url).searchParams.get('page') ?? '0';
    return HttpResponse.json({
      content: [{ id: 1, firstname: 'Ana', lastname: 'Pérez' }],
      page: { number: Number(page), size: 20, totalElements: 1, totalPages: 1 },
    });
  }),

  http.get('*/point/all', () => HttpResponse.json([])),
];
```

```ts
// src/tests/setup.ts:23 — fallar cerrado
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
```

```ts
it('no dispara dos refrescos ante 401 concurrentes', async () => {
  let refreshes = 0;
  server.use(http.post('*/auth/refresh', () => {
    refreshes++;
    return HttpResponse.json({ accessToken: 'nuevo', roles: ['ROLE_USER'] });
  }));

  await Promise.all([
    axiosWithAuth.get('/user/all'),
    axiosWithAuth.get('/point/all'),
  ]);

  expect(refreshes).toBe(1);
});
```

```ts
it('aborta la búsqueda anterior al cambiar el filtro', async () => {
  vi.useFakeTimers();
  const signals: AbortSignal[] = [];
  server.use(http.post('*/plant/search', async ({ request }) => {
    signals.push(request.signal);
    return HttpResponse.json([]);
  }));

  const { rerender } = render(<PlantReportSearch onChange={vi.fn()} />);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'A' } });
  await act(() => vi.advanceTimersByTimeAsync(300));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ana' } });

  expect(signals[0].aborted).toBe(true);
  vi.useRealTimers();
});
```

Tres correcciones de infraestructura en la misma tanda: unificar `vitest.config.ts`/`vitest.config.cjs` en un único `vitest.config.ts` con `alias: { '@': ... }` (la config TS actual no lo tiene, `test:watch` puede romperse), instalar `@vitest/coverage-v8` para `package.json:11`, y quitar `vi.spyOn(console, 'error')` de `src/tests/setup.ts:28`.

### 19. Hoja de ruta por oleadas

| Oleada | Archivos tocados | Cambio | Criterio de aceptación |
|---|---|---|---|
| 0. Seguridad | `api.axios.ts`, `AuthBootstrap.tsx`, `authSlice.ts`, `userSlice.ts`, `.env`, `index.html`, `vercel.json` | Credenciales validadas con Zod, logout único, reducers puros, CSP y HTTPS | 0 `setTokens`/`localStorage` en reducers; 0 roles sin validar; `.env` fuera de git |
| 1. Errores | `utils/`, todos los `*Thunk.ts`, `*Slice.ts`, `ui/AsyncView.tsx` | `ApiErrorInfo`, `safeThunk`, `AsyncState`, middleware de notificaciones | 0 `String(error)`; 0 listas que muestren "vacío" ante `error`; toast solo en middleware |
| 2. Carreras | `plant-report.tsx`, `Autocomplete.tsx`, `PlantPositionUpdate.tsx`, thunks de lectura | `signal`, `requestId`, `condition`, `useAbortableDebounce` | Test de debounce y de desmontaje en verde; 0 peticiones en vuelo tras `unmount` |
| 3. Dominio | `PlantPositionCreate.tsx`, `PlantPositionUpdate.tsx`, `domain/plant/*` | `z.nativeEnum`, tabs extraídos, cálculo de puntos centralizado | 707 → <200 líneas por archivo; payload con `'Activo'`, no `'ACTIVO'` |
| 4. Datos | `main.tsx`, `hooks/agent/useAgent.ts`, `features/agent/*`, listados | Una sola capa de consulta, paginación servidor, `invalidateQueries` | 0 `size=1000`; 0 `refetch()` manual tras mutación; 1 sola query key por recurso |
| 5. Enrutado/UI | `App.tsx`, `routes/`, `Sidebar/`, `Pagination.tsx`, `VirtualizedTable.tsx` | Metadata única, boundary por ruta, virtualización real | 0 rutas duplicadas; test de `/unauthorized` en verde; <50 filas DOM con 10.000 datos |
| 6. Calidad/CI | `package.json`, `eslint.config.js`, configs de Vitest | Scripts `lint`/`typecheck`/coverage, umbrales, budget de bundle | ESLint 0 errores; cobertura ≥60% en capas de datos y auth; build < umbral definido |

**Estrategia de migración sin romper funcionalidad:** en la oleada 4 se mantiene el slice de Redux y se introduce la query en paralelo durante una iteración; la vista lee la query pero el dispatcher sigue actualizando el store, y se compara el output con tests de caracterización antes de borrar el slice. Igual para notificaciones: primero se añade el middleware con los mensajes actuales, luego se comentan los `toast` de la vista, y solo al verificar que siguen apareciendo se eliminan del código.

### 20. Compuertas de CI sugeridas

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint src --max-warnings 0",
    "typecheck": "tsc --noEmit -p tsconfig.app.json",
    "test": "vitest run",
    "test:ci": "vitest run --coverage",
    "verify": "npm run typecheck && npm run lint && npm run test:ci && npm run build"
  }
}
```

```ts
coverage: {
  provider: 'v8',
  reporter: ['text', 'lcov'],
  thresholds: { lines: 60, branches: 50, functions: 60, statements: 60 },
}
```

Con esto, los 81 errores de ESLint detectados hoy (79 × `no-explicit-any`, 1 `@ts-ignore`, 1 `exhaustive-deps`) dejan de ser deuda invisible: `npm run verify` falla en CI hasta que se resuelvan. El primer `any` a atacar es el de `AppRoute.element` en `routeConfig.ts:54` y los `payload: any` de los servicios generados.

### 21. Cierre: qué no debe quedar pendiente

- `ARCHITECTURE.md:16-24` debe reescribirse para describir **una** capa de datos y el storage real de tokens; hoy describe un flujo que el código no cumple.
- `package.json:2` dice `sarh-react-v19` mientras el directorio es `sarh-react-v18-main`; `INFORME_FINAL_PROYECTO.md` y los scripts `refactor_all*.py`/`full_refactor_v*.py` en la raíz son artefactos de refactorizaciones pasadas que deberían archivarse o eliminarse.
- El estado git tiene **~60 archivos modificados sin commitear** y gran parte de la nueva arquitectura (`src/routes/`, `src/tests/`, `src/utilities/`) aparece como *untracked*. Antes de cualquier refactor adicional conviene consolidar ese Working Tree en commits atómicos por capa; de lo contrario será imposible distinguir regresiones nuevas de cambios ya presentes.

Con estas seis oleadas, el proyecto pasa de un 4/10 a un 7-8/10 sin cambiar el comportamiento visible: se mantiene la misma API, las mismas rutas y los mismos mensajes al usuario, pero con límites de módulo explícitos, errores tipados, sesión verificable y tests que cubren los flujos que hoy pueden romperse silenciosamente.
