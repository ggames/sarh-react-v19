import { IconArrow } from "./HomeIcons";
import type { MetricCard } from "./homeConfig";

interface MetricCardViewProps {
  metric: MetricCard;
  loading: boolean;
  onNavigate: (link: string) => void;
}

export const MetricCardView = ({
  metric,
  loading,
  onNavigate,
}: MetricCardViewProps) => (
  <div
    onClick={() => onNavigate(metric.link)}
    style={{
      background: "#fff",
      borderRadius: 14,
      padding: "22px 20px 18px",
      boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
      border: "1px solid #f0f0f5",
      cursor: "pointer",
      transition: "box-shadow 0.2s, transform 0.15s",
      position: "relative",
    }}
    onMouseEnter={(event) => {
      event.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.11)";
      event.currentTarget.style.transform = "translateY(-2px)";
    }}
    onMouseLeave={(event) => {
      event.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.07)";
      event.currentTarget.style.transform = "translateY(0)";
    }}
  >
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: 1.1,
          color: "#6b7280",
          textTransform: "uppercase",
        }}
      >
        {metric.label}
      </span>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 40,
          height: 40,
          borderRadius: 10,
          background: metric.color,
          color: "#fff",
          flexShrink: 0,
        }}
      >
        {metric.icon}
      </span>
    </div>

    <div style={{ fontSize: 34, fontWeight: 800, color: "#111827", lineHeight: 1, marginBottom: 8 }}>
      {loading ? (
        <span
          style={{
            display: "inline-block",
            width: 52,
            height: 32,
            borderRadius: 6,
            background: "#e5e7eb",
          }}
          className="animate-pulse"
        />
      ) : (
        metric.value
      )}
    </div>

    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ fontSize: 12, color: "#6b7280" }}>{metric.subLabel}</span>
      <span style={{ color: "#9ca3af" }}>
        <IconArrow />
      </span>
    </div>
  </div>
);
