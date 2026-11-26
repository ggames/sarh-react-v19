import type { ReactNode } from "react";
import type { DashboardCounts } from "../../features/dashboard/useDashboardMetrics";
import {
  IconAgent,
  IconBriefcase,
  IconBuilding,
  IconChart,
  IconLock,
  IconPlus,
  IconReport,
  IconUserCheck,
  IconUsers,
} from "./HomeIcons";

export interface MetricCard {
  label: string;
  subLabel: string;
  value: number;
  color: string;
  icon: ReactNode;
  link: string;
}

export interface QuickAction {
  icon: ReactNode;
  iconColor: string;
  title: string;
  description: string;
  link: string;
}

export const buildMetrics = (
  counts: DashboardCounts,
  isAdmin: boolean
): MetricCard[] => {
  if (isAdmin) {
    return [
      {
        label: "CUENTAS ACTIVAS",
        subLabel: "Usuarios del Sistema",
        value: counts.users,
        color: "#e67700",
        icon: <IconUserCheck />,
        link: "/usuarios",
      },
      {
        label: "CONFIGURACIÓN PARITARIA",
        subLabel: "Puntos y Categorías",
        value: counts.points,
        color: "#7048e8",
        icon: <IconChart />,
        link: "/puntos",
      },
      {
        label: "GESTIÓN CONTRASEÑAS",
        subLabel: "Restablecimientos Pendientes",
        value: 0,
        color: "#c92a2a",
        icon: <IconLock />,
        link: "/resetpassword",
      },
    ];
  }

  return [
    {
      label: "ACTIVOS EN NÓMINA",
      subLabel: "Agentes Registrados",
      value: counts.agents,
      color: "#3b5bdb",
      icon: <IconUsers />,
      link: "/agentes/all",
    },
    {
      label: "ASIGNACIONES",
      subLabel: "Planta de Cargos",
      value: counts.plantPositions,
      color: "#2f9e44",
      icon: <IconBriefcase />,
      link: "/plantas",
    },
    {
      label: "ESTRUCTURA FICH",
      subLabel: "Departamentos / Áreas",
      value: counts.departments,
      color: "#7048e8",
      icon: <IconBuilding />,
      link: "/departamento",
    },
  ];
};

export const buildQuickActions = (
  isAdmin: boolean,
  isUser: boolean
): QuickAction[] => {
  if (isAdmin) {
    return [
      {
        icon: <IconUserCheck />,
        iconColor: "#e67700",
        title: "Administrar Usuarios",
        description: "Consultar, crear y editar cuentas de usuarios del sistema.",
        link: "/usuarios",
      },
      {
        icon: <IconChart />,
        iconColor: "#7048e8",
        title: "Configuración Paritaria y Puntos",
        description: "Actualizar porcentajes de paritarias y valor de puntos por categoría.",
        link: "/puntos",
      },
      {
        icon: <IconLock />,
        iconColor: "#c92a2a",
        title: "Administrar Contraseñas",
        description: "Restablecer contraseñas provisorias y enviar notificación por correo.",
        link: "/resetpassword",
      },
    ];
  }

  if (isUser) {
    return [
      {
        icon: <IconPlus />,
        iconColor: "#2f9e44",
        title: "Nueva Asignación de Planta",
        description: "Asignar un agente a un cargo y materia correspondiente.",
        link: "/planta/create",
      },
      {
        icon: <IconAgent />,
        iconColor: "#3b5bdb",
        title: "Registrar Nuevo Agente",
        description: "Cargar datos personales, legajo y contacto de docentes/nodocentes.",
        link: "/agente/create",
      },
    ];
  }

  return [
    {
      icon: <IconAgent />,
      iconColor: "#3b5bdb",
      title: "Ver Agentes",
      description: "Consultar el listado de agentes registrados en el sistema.",
      link: "/agentes/all",
    },
    {
      icon: <IconReport />,
      iconColor: "#7048e8",
      title: "Reportes de Planta de Personal",
      description: "Consultar filtros cruzados por departamento y exportar a Excel.",
      link: "/reporte-plantas",
    },
  ];
};
