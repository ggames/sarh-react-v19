import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { loginUser } from "../../features/user/authThunk";
import { loadUserSession } from "../../features/user/userThunk";
import { AxiosError } from "axios";
import fichLogo from "../../assets/logo_fich.svg";
import { Button } from "../../components/ui/Button";

export function Login() {
  const dispatch = useAppDispatch();
  const { accessToken, error, loading, mustChangePassword } = useAppSelector((state) => state.auth);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (accessToken && !loading) {
      navigate(mustChangePassword ? "/change" : from, { replace: true });
    }
  }, [accessToken, loading, mustChangePassword, from, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const credentials = await dispatch(loginUser({ username, password })).unwrap();
      if (credentials.mustChangePassword) {
        navigate("/change", { replace: true });
        return;
      }
      await dispatch(loadUserSession({ username: credentials.username || username }));
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof AxiosError) {
        console.error("Error al iniciar sesión:", err.response?.data?.message || err.message);
      } else {
        console.error("Error inesperado al iniciar sesión:", err);
      }
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f1b35 0%, #1a2a5e 50%, #0f1b35 100%)",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
      }}
    >
      {/* Orb top-left */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "8%",
          width: 260,
          height: 260,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(79,107,213,0.35) 0%, transparent 70%)",
          filter: "blur(20px)",
          pointerEvents: "none",
        }}
      />
      {/* Orb bottom-right */}
      <div
        style={{
          position: "absolute",
          bottom: "8%",
          right: "6%",
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,77,191,0.4) 0%, transparent 70%)",
          filter: "blur(24px)",
          pointerEvents: "none",
        }}
      />

      {/* Card */}
      <div
        style={{
          background: "#f2f4f8",
          borderRadius: 20,
          padding: "40px 44px 32px",
          width: "100%",
          maxWidth: 420,
          boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
          <img
            src={fichLogo}
            alt="Logo FICH"
            style={{ height: 64, width: "auto" }}
          />
        </div>

        {/* Title */}
        <h1
          style={{
            textAlign: "center",
            fontSize: 22,
            fontWeight: 700,
            color: "#12213d",
            margin: "0 0 6px",
            letterSpacing: -0.3,
          }}
        >
          Sistema SARH
        </h1>
        <p
          style={{
            textAlign: "center",
            fontSize: 13,
            color: "#4a7fe5",
            margin: "0 0 28px",
          }}
        >
          Facultad de Ingeniería y Ciencias Hídricas · UNL
        </p>

        {/* Error */}
        {error && (
          <div
            style={{
              background: "#fee2e2",
              border: "1px solid #fca5a5",
              borderRadius: 10,
              padding: "10px 14px",
              marginBottom: 18,
              textAlign: "center",
              color: "#dc2626",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          {/* Usuario */}
          <label
            htmlFor="username"
            style={{
              display: "block",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1.2,
              color: "#374151",
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            USUARIO
          </label>
          <div style={{ position: "relative", marginBottom: 20 }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#9ca3af",
                fontSize: 15,
              }}
            >
              {/* person icon */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </span>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              autoComplete="username"
              required
              style={{
                width: "100%",
                padding: "11px 14px 11px 40px",
                borderRadius: 10,
                border: username ? "1.5px solid #4a7fe5" : "1.5px solid #d1d5db",
                background: "#fff",
                fontSize: 14,
                color: "#12213d",
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#4a7fe5")}
              onBlur={(e) => (e.target.style.borderColor = username ? "#4a7fe5" : "#d1d5db")}
            />
          </div>

          {/* Contraseña */}
          <label
            htmlFor="password"
            style={{
              display: "block",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1.2,
              color: "#374151",
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            CONTRASEÑA
          </label>
          <div style={{ position: "relative", marginBottom: 28 }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#9ca3af",
                fontSize: 15,
              }}
            >
              {/* lock icon */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              style={{
                width: "100%",
                padding: "11px 14px 11px 40px",
                borderRadius: 10,
                border: "1.5px solid #d1d5db",
                background: "#fff",
                fontSize: 14,
                color: "#12213d",
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#4a7fe5")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
          </div>

          {/* Submit */}
          <Button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px 0",
              borderRadius: 12,
              background: loading
                ? "#a5b4fc"
                : "linear-gradient(90deg, #3b5bdb 0%, #5c7cfa 100%)",
              color: "#fff",
              fontSize: 15,
              fontWeight: 600,
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              transition: "opacity 0.2s, transform 0.1s",
              letterSpacing: 0.3,
            }}
            onMouseEnter={(e) => { if (!loading) (e.currentTarget.style.opacity = "0.9"); }}
            onMouseLeave={(e) => { (e.currentTarget.style.opacity = "1"); }}
          >
            {loading ? (
              <>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  style={{ animation: "spin 0.8s linear infinite" }}
                >
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" />
                </svg>
                Ingresando…
              </>
            ) : (
              <>
                Iniciar Sesión
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </>
            )}
          </Button>
        </form>

        {/* Footer */}
        <p
          style={{
            textAlign: "center",
            fontSize: 11.5,
            color: "#9ca3af",
            marginTop: 24,
            marginBottom: 0,
          }}
        >
          Personal autorizado FICH · Universidad Nacional del Litoral
        </p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
