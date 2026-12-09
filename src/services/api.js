// cliente de datos del proyecto: todas las pantallas piden y guardan informacion a traves de este archivo.
// - sesion real: usa fetch contra el backend y agrega el token jwt en cada peticion.
// - modo demo visual: responde el adaptador local (src/demo), con las mismas rutas y sin tocar el servidor.

import { obtenerToken, cerrarSesion, esModoDemo } from "../data/authData";

export const URL_BASE = (import.meta.env?.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

// crea un error con el mensaje del servidor y su codigo http (401, 403, 404...)
const crearError = (mensaje, status) => Object.assign(new Error(mensaje), { status });

async function peticion(ruta, metodo = "GET", body = null) {
  if (esModoDemo()) {
    // el adaptador y sus datos de ejemplo se descargan solo cuando alguien entra al demo
    const { responderDemo } = await import("../demo/demoApi");
    return responderDemo(ruta, metodo, body);
  }

  const token = obtenerToken();

  let respuesta;
  try {
    respuesta = await fetch(`${URL_BASE}${ruta}`, {
      method: metodo,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw crearError("No se pudo conectar con el servidor.", 0);
  }

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    // si el token vencio en una ruta normal, se cierra la sesion y se vuelve al login
    if (respuesta.status === 401 && token && !ruta.startsWith("/api/v1/auth/")) {
      cerrarSesion();
      window.location.assign("/login");
    }
    throw crearError(datos.mensaje || "Ocurrio un error inesperado.", respuesta.status);
  }

  return datos;
}

// metodos cortos para usar en las pantallas: api.get("/api/v1/jugadores")
export const api = {
  get: (ruta) => peticion(ruta),
  post: (ruta, body) => peticion(ruta, "POST", body),
  put: (ruta, body) => peticion(ruta, "PUT", body),
  patch: (ruta, body) => peticion(ruta, "PATCH", body),
  delete: (ruta) => peticion(ruta, "DELETE"),
};

// post /api/v1/auth/login -> devuelve { token, usuario }
export const iniciarSesion = (correo, password) => api.post("/api/v1/auth/login", { correo, password });

// get /api/v1/auth/me -> devuelve { token, usuario } si el token sigue vigente
export const obtenerPerfil = () => api.get("/api/v1/auth/me");

// get /api/health sin sesion: true si el backend esta despierto y con base de datos
export async function servidorDisponible(esperaMs = 8000) {
  try {
    const respuesta = await fetch(`${URL_BASE}/api/health`, { signal: AbortSignal.timeout(esperaMs) });
    return respuesta.ok;
  } catch {
    return false;
  }
}
