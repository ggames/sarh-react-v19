// src/routes/routeConfig.ts
/**
 * Centralised route configuration for the application.
 * Each entry describes the URL path, the lazy‑loaded component, and the
 * roles that are permitted to access the route. The configuration is used in
 * App.tsx to generate the <Routes> tree programmatically, eliminating the
 * duplicated RequireAuth groups.
 */

import { createElement, lazy, type ComponentType } from 'react';
import { Roles } from '@/constants/Roles';

// Lazy imports – keep the same as in App.tsx
const Login = lazy(() => import('@/pages/Login/Login').then(m => ({ default: m.Login })));
const Unauthorized = lazy(() => import('@/components/Unauthorized').then(m => ({ default: m.Unauthorized })));
const PageNotFound = lazy(() => import('@/components/PageNotFound').then(m => ({ default: m.PageNotFound })));
const Home = lazy(() => import('@/components/Home').then(m => ({ default: m.Home })));

// Plantas
const StaffingPlans = lazy(() => import('@/pages/plant/StaffingPlans').then(m => ({ default: m.StaffingPlans })));
const PlantPositionCreate = lazy(() => import('@/pages/plant/PlantPositionCreate').then(m => ({ default: m.PlantPositionCreate })));
const PlantPositionUpdate = lazy(() => import('@/pages/plant/PlantPositionUpdate').then(m => ({ default: m.PlantPositionUpdate })));
const PlantReport = lazy(() => import('@/pages/plant-report/plant-report').then(m => ({ default: m.PlantReport })));
const ReportPage = lazy(() => import('@/pages/reports/ReportPage').then(m => ({ default: m.ReportPage })));

// Agentes
const ListOfAgents = lazy(() => import('@/pages/agent/ListOfAgents').then(m => ({ default: m.ListOfAgents })));
const Agent = lazy(() => import('@/pages/agent/Agent').then(m => ({ default: m.Agent })));
const AgentCreate = () => createElement(Agent, { mode: 'create' });
const AgentEdit = () => createElement(Agent, { mode: 'edit' });

// Cargos / Posiciones
const ListPositions = lazy(() => import('@/pages/position/ListPositions').then(m => ({ default: m.ListPositions })));
const Position = lazy(() => import('@/pages/position/Position').then(m => ({ default: m.Position })));
const PositionCreate = () => createElement(Position, { mode: 'create' });
const PositionEdit = () => createElement(Position, { mode: 'edit' });

// Departamentos y Materias
const TableOrganizationalUnit = lazy(() => import('@/pages/organizational-unit/TableOrganizationalUnit').then(m => ({ default: m.TableOrganizationalUnit })));
const OrganizationalUnitFC = lazy(() => import('@/pages/organizational-unit/OrganizationalUnit').then(m => ({ default: m.OrganizationalUnitFC })));
const OrganizationalUnitCreate = () => createElement(OrganizationalUnitFC, { mode: 'create' });
const OrganizationalUnitEdit = () => createElement(OrganizationalUnitFC, { mode: 'edit' });
const TableSubOrganizational = lazy(() => import('@/pages/organizational-subunit/TableSubOrganizational').then(m => ({ default: m.TableSubOrganizational })));
const OrganizationalSubunit = lazy(() => import('@/pages/organizational-subunit/OrganizationalSubunit').then(m => ({ default: m.OrganizationalSubunit })));
const SubOrganizationalCreate = () => createElement(OrganizationalSubunit, { mode: 'create' });
const SubOrganizationalEdit = () => createElement(OrganizationalSubunit, { mode: 'edit' });

// Puntos y Transformaciones
const Point = lazy(() => import('@/pages/point/Point').then(m => ({ default: m.Point })));
const Transformation = lazy(() => import('@/pages/transformation/Transformation'));
const ListOfTransformations = lazy(() => import('@/pages/transformation/ListOfTransformations').then(m => ({ default: m.ListOfTransformations })));

// Usuarios y Auth
const ListOfUsers = lazy(() => import('@/pages/user/ListOfUsers').then(m => ({ default: m.ListOfUsers })));
const RegisterForm = lazy(() => import('@/pages/user/RegisterForm').then(m => ({ default: m.RegisterForm })));
const RegisterCreate = () => createElement(RegisterForm, { mode: 'create' });
const RegisterEdit = () => createElement(RegisterForm, { mode: 'edit' });
const ResetPassword = lazy(() => import('@/pages/reset-password/Reset-Password').then(m => ({ default: m.ResetPassword })));
const RestartPassword = lazy(() => import('@/pages/Login/RestartPassword').then(m => ({ default: m.RestartPassword })));

/**
 * Tipo de cada ruta del mapa.
 */
export interface AppRoute {
  path: string; // exact path (no trailing slash) – use ':' for params
  element: ComponentType;
  /** Roles that can access this route; undefined means public */
  allowedRoles?: string[];
  /** If true, the route will be rendered inside the main Layout */
  layout?: boolean;
}

export const routes: AppRoute[] = [
  // Public routes
  { path: '/login', element: Login },
  { path: '/unauthorized', element: Unauthorized },
  // Protected routes (layout = true) – group 1 (consult, admin, user)
  { path: '/', element: Home, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/materias', element: TableSubOrganizational, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/departamento', element: TableOrganizationalUnit, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/cargos/all', element: ListPositions, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/agentes/all', element: ListOfAgents, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/plantas', element: StaffingPlans, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/transformaciones', element: ListOfTransformations, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/reporte-plantas', element: PlantReport, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/informes/:reportId', element: ReportPage, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },
  { path: '/change', element: RestartPassword, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN, Roles.ROLE_USER], layout: true },

  // Group 2 – consult & admin only
  { path: '/puntos', element: Point, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN], layout: true },
  { path: '/usuarios', element: ListOfUsers, allowedRoles: [Roles.ROLE_ONLY_CONSULT, Roles.ROLE_ADMIN], layout: true },

  // Group 3 – admin only (account management)
  { path: '/resetpassword', element: ResetPassword, allowedRoles: [Roles.ROLE_ADMIN], layout: true },
  { path: '/register/create', element: RegisterCreate, allowedRoles: [Roles.ROLE_ADMIN], layout: true, },
  { path: '/register/edit/:id', element: RegisterEdit, allowedRoles: [Roles.ROLE_ADMIN], layout: true },

  // Group 4 – user (operador) only – CRUD pages
  { path: '/agente/create', element: AgentCreate, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/agente/edit/:id', element: AgentEdit, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/transformacion', element: Transformation, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/planta/edit/:id', element: PlantPositionUpdate, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/planta/create', element: PlantPositionCreate, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/cargo/edit/:id', element: PositionEdit, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/cargo/create', element: PositionCreate, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/departamento/edit/:id', element: OrganizationalUnitEdit, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/departamento/create', element: OrganizationalUnitCreate, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/materia/edit/:id', element: SubOrganizationalEdit, allowedRoles: [Roles.ROLE_USER], layout: true },
  { path: '/materia/create', element: SubOrganizationalCreate, allowedRoles: [Roles.ROLE_USER], layout: true },

  // Catch‑all NotFound (public – no auth needed)
  { path: '*', element: PageNotFound },
];
