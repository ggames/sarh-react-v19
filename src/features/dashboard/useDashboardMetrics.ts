import { useEffect, useState } from "react";
import {
  fetchDashboardAgents,
  fetchDashboardOrganizations,
  fetchDashboardPlants,
  fetchDashboardPoints,
  fetchDashboardUsers,
} from "./dashboardService";

export interface DashboardCounts {
  agents: number;
  plantPositions: number;
  departments: number;
  users: number;
  points: number;
}

const initialCounts: DashboardCounts = {
  agents: 0,
  plantPositions: 0,
  departments: 0,
  users: 0,
  points: 0,
};

export const extractArrayLength = (data: unknown): number =>
  Array.isArray(data) ? data.length : 0;

export const extractTotalAgents = (data: unknown): number => {
  if (Array.isArray(data)) return data.length;
  if (!data || typeof data !== "object") return 0;

  const pageData = data as {
    page?: { totalElements?: number };
    totalElements?: number;
    content?: unknown[];
  };

  return (
    pageData.page?.totalElements ??
    pageData.totalElements ??
    extractArrayLength(pageData.content)
  );
};

export const useDashboardMetrics = (isAdmin: boolean) => {
  const [counts, setCounts] = useState<DashboardCounts>(initialCounts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setLoading(true);

      try {
        if (isAdmin) {
          const [users, points] = await Promise.allSettled([
            fetchDashboardUsers(),
            fetchDashboardPoints(),
          ]);

          if (isMounted) {
            setCounts((prev) => ({
              ...prev,
              users: users.status === "fulfilled" ? extractArrayLength(users.value.data) : 0,
              points: points.status === "fulfilled" ? extractArrayLength(points.value.data) : 0,
            }));
          }
        } else {
          const [agents, plants, organizations] = await Promise.allSettled([
            fetchDashboardAgents(),
            fetchDashboardPlants(),
            fetchDashboardOrganizations(),
          ]);

          if (isMounted) {
            setCounts((prev) => ({
              ...prev,
              agents: agents.status === "fulfilled" ? extractTotalAgents(agents.value.data) : 0,
              plantPositions: plants.status === "fulfilled" ? extractArrayLength(plants.value.data) : 0,
              departments: organizations.status === "fulfilled" ? extractArrayLength(organizations.value.data) : 0,
            }));
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  return { counts, loading };
};
