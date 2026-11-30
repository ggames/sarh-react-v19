export interface ReportMenuItem {
  id: string;
  label: string;
  path: string;
}

export const reportMenuItems: ReportMenuItem[] = [
  { id: 'ocupacion-planta', label: 'Ocupación de la planta', path: '/informes/ocupacion-planta' },
  { id: 'distribucion-ocupacion', label: 'Distribución de ocupación', path: '/informes/distribucion-ocupacion' },
  { id: 'vacantes-criticas', label: 'Vacantes críticas', path: '/informes/vacantes-criticas' },
  { id: 'movimientos', label: 'Movimientos de planta', path: '/informes/movimientos' },
  { id: 'carga-puntos', label: 'Carga por puntos', path: '/informes/carga-puntos' },
  { id: 'historial-planta', label: 'Historial de planta', path: '/informes/historial-planta' },
  { id: 'resoluciones', label: 'Resoluciones', path: '/informes/resoluciones' },
  { id: 'jerarquia-cargos', label: 'Jerarquía de cargos', path: '/informes/jerarquia-cargos' },
  { id: 'integridad-datos', label: 'Integridad de datos', path: '/informes/integridad-datos' },
  { id: 'accesos', label: 'Accesos y tokens', path: '/informes/accesos' },
  { id: 'coste-puntos', label: 'Coste estimado por puntos', path: '/informes/coste-puntos' },
];
