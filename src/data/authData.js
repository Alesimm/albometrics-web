// manejo de la sesion del usuario. hay dos tipos de sesion y nunca conviven:
// - real: token jwt + perfil en sessionStorage (se pierde al cerrar la pestaña; el token dura 2 horas).
// - demo visual: solo guarda el rol elegido; no hay token y ninguna peticion de datos llega al servidor.
// suscribirSesion permite que la interfaz se entere de cualquier cambio (ver hooks/useSesion).

const CLAVE_TOKEN = "cc_token";
const CLAVE_USUARIO = "cc_usuario_sesion";
const CLAVE_DEMO = "cc_demo_rol";

export const ROLES = ["ADMIN", "CUERPO_TECNICO", "ANALISTA_LECTURA"];

// nombres amigables de los 3 roles del backend para mostrarlos en pantalla
export const ETIQUETA_ROL = {
  ADMIN: "Administrador",
  CUERPO_TECNICO: "Cuerpo Técnico",
  ANALISTA_LECTURA: "Analista de Lectura",
};

const oyentes = new Set();
let version = 0;

function avisar() {
  version += 1;
  oyentes.forEach((oyente) => oyente());
}

export function suscribirSesion(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

// numero que cambia cada vez que cambia la sesion (lo usa useSyncExternalStore)
export const obtenerVersionSesion = () => version;

function leer(clave) {
  try {
    return sessionStorage.getItem(clave);
  } catch {
    return null;
  }
}

function escribir(pares) {
  try {
    // versiones anteriores guardaban el token en localStorage: se limpia para no dejar rastros
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
    for (const [clave, valor] of Object.entries(pares)) {
      if (valor === null) sessionStorage.removeItem(clave);
      else sessionStorage.setItem(clave, valor);
    }
  } catch {
    // si el navegador bloquea el almacenamiento, la sesion solo dura mientras no se recargue
  }
  avisar();
}

// ---------- modo demo visual ----------

export const obtenerRolDemo = () => {
  const rol = leer(CLAVE_DEMO);
  return ROLES.includes(rol) ? rol : null;
};

export const esModoDemo = () => obtenerRolDemo() !== null;

const usuarioDemo = (rol) => ({
  id: "demo",
  nombre: "Visitante Demo",
  correo: "demo@albometrics.app",
  rol,
  cargo: "Recorrido de demostración",
});

// entra al demo con un rol (cierra cualquier sesion real que hubiera)
export const iniciarDemo = (rol = "ADMIN") =>
  escribir({ [CLAVE_TOKEN]: null, [CLAVE_USUARIO]: null, [CLAVE_DEMO]: ROLES.includes(rol) ? rol : "ADMIN" });

export const cambiarRolDemo = (rol) => {
  if (esModoDemo() && ROLES.includes(rol)) escribir({ [CLAVE_DEMO]: rol });
};

// ---------- sesion real ----------

// devuelve el token guardado o null (en modo demo nunca hay token)
export const obtenerToken = () => (esModoDemo() ? null : leer(CLAVE_TOKEN));

// devuelve los datos del usuario (id, nombre, correo, rol, cargo) o null si no hay sesion
export const obtenerUsuario = () => {
  const rolDemo = obtenerRolDemo();
  if (rolDemo) return usuarioDemo(rolDemo);
  try {
    const guardado = leer(CLAVE_USUARIO);
    return guardado ? JSON.parse(guardado) : null;
  } catch {
    return null;
  }
};

export const haySesion = () => esModoDemo() || Boolean(obtenerToken());

// guarda el token y el usuario despues de un login exitoso
export const guardarSesion = (token, usuario) =>
  escribir({ [CLAVE_DEMO]: null, [CLAVE_TOKEN]: token, [CLAVE_USUARIO]: JSON.stringify(usuario) });

// actualiza los datos del usuario y el token renovado (despues de validar /me o cambiar la contraseña)
export const guardarUsuario = (usuario, tokenRenovado = null) => {
  if (esModoDemo()) return;
  escribir({ [CLAVE_USUARIO]: JSON.stringify(usuario), ...(tokenRenovado ? { [CLAVE_TOKEN]: tokenRenovado } : {}) });
};

// borra la sesion completa: real o demo
export const cerrarSesion = () => escribir({ [CLAVE_TOKEN]: null, [CLAVE_USUARIO]: null, [CLAVE_DEMO]: null });

// ---------- permisos por rol (rbac) ----------

// sin sesion no hay rol: los permisos quedan en falso (minimo privilegio)
export const obtenerRolActual = () => obtenerUsuario()?.rol || null;

export const puedeGestionarPlantel = (rol = obtenerRolActual()) => rol === "ADMIN";

export const puedeGestionarTactica = (rol = obtenerRolActual()) => rol === "ADMIN" || rol === "CUERPO_TECNICO";

export const puedeAccederMedico = (rol = obtenerRolActual()) => rol === "ADMIN" || rol === "CUERPO_TECNICO";

export const puedeEliminarRegistros = (rol = obtenerRolActual()) => rol === "ADMIN";
