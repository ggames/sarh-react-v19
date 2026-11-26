import api from "@/api/api.axios";

export const fetchDashboardUsers = () => api.get("/user/all");
export const fetchDashboardPoints = () => api.get("/point/all");
export const fetchDashboardAgents = () =>
  api.get("/agent/all?page=0&size=1");
export const fetchDashboardPlants = () => api.get("/plant/all");
export const fetchDashboardOrganizations = () => api.get("/organizational/all");
