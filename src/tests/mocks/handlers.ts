import { http, HttpResponse } from 'msw';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const endpoint = (path: string) => `${API}${path}`;

const credentials = {
  accessToken: 'test-access-token',
  user: 'test-user',
  roles: ['ROLE_ADMIN'],
};

const page = (items: unknown[]) => ({
  content: items,
  page: 0,
  size: 1000,
  totalElements: items.length,
});

const jsonPage = (items: unknown[]) => HttpResponse.json(page(items));

export const handlers = [
  http.get(endpoint('/auth/csrf'), () =>
    new HttpResponse(null, {
      status: 204,
      headers: { 'x-xsrf-token': 'test-csrf-token' },
    })
  ),
  http.post(endpoint('/auth/refresh'), () => HttpResponse.json(credentials)),
  http.post(endpoint('/auth/log-in'), () => HttpResponse.json(credentials)),
  http.post(endpoint('/auth/logout'), () => HttpResponse.json({ ok: true })),
  http.post(endpoint('/auth/change'), () =>
    HttpResponse.json({ message: 'Contraseña actualizada' })
  ),
  http.post(endpoint('/api/admin/user/:id/reset-password'), () =>
    HttpResponse.json({ ok: true })
  ),

  http.get(endpoint('/agent/all'), () =>
    jsonPage([{ id: 1, name: 'Agente de prueba' }])
  ),
  http.get(endpoint('/agent/:id'), ({ params }) =>
    HttpResponse.json({ id: Number(params.id), name: 'Agente de prueba' })
  ),
  http.post(endpoint('/agent/create'), () => HttpResponse.json({ id: 2 })),
  http.put(endpoint('/agent/update/:id'), () => HttpResponse.json({ ok: true })),
  http.delete(endpoint('/agent/:id'), () => new HttpResponse(null, { status: 204 })),

  http.get(endpoint('/plant/all'), () =>
    jsonPage([{ id: 1, name: 'Planta de prueba' }])
  ),
  http.get(endpoint('/plant/:id'), ({ params }) =>
    HttpResponse.json({ id: Number(params.id), name: 'Planta de prueba' })
  ),
  http.post(endpoint('/plant/create'), () => HttpResponse.json({ id: 3 })),
  http.put(endpoint('/plant/update/:id'), () => HttpResponse.json({ ok: true })),
  http.delete(endpoint('/plant/:id'), () => new HttpResponse(null, { status: 204 })),

  http.get(endpoint('/point/all'), () =>
    jsonPage([{ id: 1, name: 'Punto de prueba' }])
  ),
  http.post(endpoint('/point'), () => HttpResponse.json({ id: 4 })),
  http.put(endpoint('/point/:id'), () => HttpResponse.json({ ok: true })),
  http.delete(endpoint('/point/:id'), () => new HttpResponse(null, { status: 204 })),

  http.get(endpoint('/position/all'), () =>
    jsonPage([{ id: 1, name: 'Cargo de prueba' }])
  ),
  http.get(endpoint('/position/vacant'), () => jsonPage([])),
  http.get(endpoint('/position/available'), () => jsonPage([])),
  http.get(endpoint('/position/:id'), ({ params }) =>
    HttpResponse.json({ id: Number(params.id), name: 'Cargo de prueba' })
  ),

  http.get(endpoint('/transformation/all'), () => jsonPage([])),
  http.get(endpoint('/transformation/last'), () => HttpResponse.json(null)),

  http.get(endpoint('/reports/catalog'), () =>
    HttpResponse.json([
      {
        id: 'movimientos',
        type: 'MOVIMIENTOS',
        title: 'Movimientos de planta',
        description: 'Altas, bajas y traslados',
        dateRangeSupported: true,
        unitFilterSupported: true,
      },
      {
        id: 'distribucion-ocupacion',
        type: 'DISTRIBUCION_OCUPACION',
        title: 'Distribución de ocupación',
        description: 'Ocupación y vacantes por unidad con gráficos',
        dateRangeSupported: false,
        unitFilterSupported: true,
      },
    ])
  ),
  http.get(endpoint('/reports/:reportId/excel'), () =>
    new HttpResponse(new Blob(['excel']), {
      headers: {
        'content-type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    })
  ),
  http.get(endpoint('/reports/distribucion-ocupacion'), () =>
    HttpResponse.json({
      type: 'DISTRIBUCION_OCUPACION',
      title: 'Distribución de ocupación',
      headers: ['Dimension', 'Categoria', 'Cargos', 'Ocupados', 'Vacantes', 'Puntos'],
      rows: [
        ['TOTAL', 'Total', 3, 2, 1, 9],
        ['UNIDAD', 'Unidad A', 2, 1, 1, 5],
        ['UNIDAD', 'Unidad B', 1, 1, 0, 4],
      ],
      limit: 1000,
      generatedAt: '2026-11-26T12:00:00',
    })
  ),
  http.get(endpoint('/reports/:reportId'), ({ params }) =>
    HttpResponse.json({
      type: String(params.reportId).toUpperCase(),
      title: 'Movimientos de planta',
      headers: ['Fecha', 'Cargo'],
      rows: [['2024-01-02', 'Analista']],
      limit: 1000,
      generatedAt: '2026-11-26T12:00:00',
    })
  ),

  http.get(endpoint('/user/all'), () => jsonPage([])),
  http.post(endpoint('/user/create'), () => HttpResponse.json({ id: 5 })),
  http.put(endpoint('/user/update/:id'), () => HttpResponse.json({ id: 0 })),
  http.get(endpoint('/user/:username/photo'), () =>
    new HttpResponse(new Blob(['foto'], { type: 'image/png' }), {
      headers: { 'content-type': 'image/png' },
    })
  ),
  http.put(endpoint('/user/:id'), () =>
    HttpResponse.json('/uploads/photo.png')
  ),

  ...['role', 'organization', 'suborganizational', 'sidebar', 'planthistory'].map(
    (resource) => http.get(endpoint(`/${resource}/all`), () => jsonPage([]))
  ),
];
