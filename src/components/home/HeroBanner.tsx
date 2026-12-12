interface HeroBannerProps {
  displayName: string;
}


export const HeroBanner = ({ displayName }: HeroBannerProps) => (
  <div
    style={{
      background: "linear-gradient(120deg, #1e3a8a 0%, #1d4ed8 60%, #312e81 100%)",
      borderRadius: 16,
      padding: "36px 40px",
      marginBottom: 36,
      position: "relative",
      overflow: "hidden",
      color: "#fff",
    }}
  >
    <div
      style={{
        position: "absolute",
        right: -40,
        bottom: -60,
        width: 240,
        height: 240,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.06)",
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: 80,
        top: -30,
        width: 140,
        height: 140,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.04)",
        pointerEvents: "none",
      }}
    />
    <span
      style={{
        display: "inline-block",
        background: "rgba(255,255,255,0.18)",
        borderRadius: 20,
        padding: "4px 14px",
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: 1,
        color: "#c7d9ff",
        marginBottom: 14,
        textTransform: "uppercase",
      }}
    >
      SARH · FICH UNL
    </span>
    <h1
      style={{
        fontSize: 32,
        fontWeight: 800,
        margin: "0 0 12px",
        letterSpacing: -0.5,
      }}
    >
      Bienvenido, {displayName}
    </h1>
    <p
      style={{
        fontSize: 14,
        color: "rgba(255,255,255,0.75)",
        maxWidth: 520,
        lineHeight: 1.65,
        margin: 0,
      }}
    >
      Panel de control general del Sistema de Administración de Recursos Humanos.
      Gestiona agentes, cargos de planta, estructura institucional y reportes académicos
      desde una única interfaz centralizada.
    </p>
  </div>
);
