import { IconArrow } from "./HomeIcons";
import type { QuickAction } from "./homeConfig";

interface QuickActionViewProps {
  action: QuickAction;
  onNavigate: (link: string) => void;
}

export const QuickActionView = ({
  action,
  onNavigate,
}: QuickActionViewProps) => (
  <div
    onClick={() => onNavigate(action.link)}
    style={{
      background: "#fff",
      borderRadius: 14,
      padding: "22px 24px",
      border: "1px solid #f0f0f5",
      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: 18,
      transition: "box-shadow 0.2s, transform 0.15s",
    }}
    onMouseEnter={(event) => {
      event.currentTarget.style.boxShadow = "0 6px 18px rgba(0,0,0,0.1)";
      event.currentTarget.style.transform = "translateY(-2px)";
    }}
    onMouseLeave={(event) => {
      event.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)";
      event.currentTarget.style.transform = "translateY(0)";
    }}
  >
    <span
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 42,
        height: 42,
        borderRadius: 12,
        background: `${action.iconColor}18`,
        color: action.iconColor,
        flexShrink: 0,
      }}
    >
      {action.icon}
    </span>

    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 4 }}>
        {action.title}
      </div>
      <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>
        {action.description}
      </div>
    </div>

    <span style={{ color: "#9ca3af", flexShrink: 0 }}>
      <IconArrow />
    </span>
  </div>
);
