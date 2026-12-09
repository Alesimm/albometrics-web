import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { obtenerPerfil } from "../services/api";
import { obtenerToken, guardarUsuario, cerrarSesion } from "../data/authData";
import { useSesion } from "../hooks/useSesion";

// guardia de las pantallas privadas: si no hay sesion valida manda al login.
// - sesion real: al recargar pregunta al backend (/me) si el token sigue vigente antes de mostrar la pantalla.
// - modo demo visual: entra de inmediato, sin consultar al servidor.
// si recibe rolesPermitidos y el rol actual no esta incluido, redirige a /dashboard.

// token ya validado en esta carga de la pagina: evita repetir /me al navegar entre rutas protegidas
let tokenVerificado = null;

const RutaPrivada = ({ rolesPermitidos = null }) => {
  const { esDemo, rol } = useSesion();
  const tieneToken = Boolean(obtenerToken());
  const [verificacion, setVerificacion] = useState(() => (tieneToken && obtenerToken() === tokenVerificado ? "valida" : "pendiente"));

  useEffect(() => {
    if (esDemo || !tieneToken || obtenerToken() === tokenVerificado) return;

    let activo = true;
    obtenerPerfil()
      .then(({ token, usuario }) => {
        if (!activo) return;
        guardarUsuario(usuario, token);
        tokenVerificado = obtenerToken();
        setVerificacion("valida");
      })
      .catch((error) => {
        if (!activo) return;
        // si el token no sirve (401) se borra la sesion guardada
        if (error.status === 401) cerrarSesion();
        setVerificacion("rechazada");
      });

    return () => {
      activo = false;
    };
  }, [esDemo, tieneToken]);

  const estado = esDemo ? "valida" : tieneToken ? verificacion : "rechazada";

  if (estado === "rechazada") return <Navigate to="/login" replace />;

  if (estado === "pendiente") {
    return (
      <div role="status" className="h-screen bg-[#050505] flex flex-col items-center justify-center text-white select-none">
        <div className="w-7 h-7 rounded-full border-2 border-white/10 border-t-white animate-spin mb-3" />
        <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-neutral-400">
          AlboMetrics // Verificando sesión
        </span>
      </div>
    );
  }

  if (Array.isArray(rolesPermitidos) && !rolesPermitidos.includes(rol)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default RutaPrivada;
