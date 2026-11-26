# Arquitectura del proyecto SARH React

## Estructura de carpetas
```
src/
  api/                # configuración de axios
  components/         # UI y layout
    ui/               # componentes reutilizables (Button, Input, ...)
  features/           # slices de Redux Toolkit
  hooks/              # custom hooks (useForm, useAgent, ...)
  services/           # capa que envuelve axios
  utilities/          # helpers (tokenStorage, etc.)
```

## Flujo de datos
- UI despacha acciones → thunks → services → API.
- Respuestas actualizan el store y la UI se suscribe vía `useSelector`.
- Lógica de negocio aislada en hooks (`useForm`).

## Principios aplicados
- SOLID, DRY, KISS.
- Separación clara entre componentes presentacionales y contenedores.
- Manejo centralizado de errores con `ErrorBoundary`.
- Tokens almacenados en cookies HttpOnly (js‑cookie).
