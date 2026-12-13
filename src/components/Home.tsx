import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../hooks/store";
import { RootState } from "../features";
import { useDashboardMetrics } from "../features/dashboard/useDashboardMetrics";
import { HeroBanner } from "./home/HeroBanner";
import { MetricCardView } from "./home/MetricCardView";
import { QuickActionView } from "./home/QuickActionView";
import { buildMetrics, buildQuickActions } from "./home/homeConfig";

const sectionTitleStyle = {
  fontSize: 18,
  fontWeight: 700,
  color: "#111827",
  marginBottom: 18,
} as const;

export const Home = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state: RootState) => state.auth.user);
  const roles = useAppSelector((state: RootState) => state.auth.roles);

  const isAdmin = roles.includes("ROLE_ADMIN");
  const isUser = roles.includes("ROLE_USER");

  const displayName = user
    ? user.replace(/(^\w{1})|(\s+\w{1})/g, (letter) => letter.toUpperCase())
    : "Usuario";

  const { counts, loading } = useDashboardMetrics(isAdmin);
  const metrics = buildMetrics(counts, isAdmin);
  const quickActions = buildQuickActions(isAdmin, isUser);

  return (
    <div
      style={{
        padding: "0 0 40px",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        color: "#1a1a2e",
        maxWidth: 1100,
        margin: "0 auto",
      }}
    >
      <HeroBanner displayName={displayName} />

      <h2 style={sectionTitleStyle}>Métricas Principales</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${metrics.length}, 1fr)`,
          gap: 16,
          marginBottom: 40,
        }}
      >
        {metrics.map((metric) => (
          <MetricCardView
            key={metric.label}
            metric={metric}
            loading={loading}
            onNavigate={navigate}
          />
        ))}
      </div>

      <h2 style={sectionTitleStyle}>Acciones y Operaciones Frecuentes</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
        }}
      >
        {quickActions.map((action) => (
          <QuickActionView
            key={action.title}
            action={action}
            onNavigate={navigate}
          />
        ))}
      </div>
    </div>
  );
};
