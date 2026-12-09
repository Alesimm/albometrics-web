// rutas demo de cuentas y seguridad. nada se autentica de verdad: solo se simula la gestion
// para que el visitante vea como funciona la administracion de cuentas.

import { CUENTAS_DEMO } from "../../data/clubData";
import { leerColeccion, guardarColeccion, idDemo } from "../almacen";
import { ruta, errorDemo, noEncontrado, exigirRol } from "../ayudas";

const leerCuentas = () => leerColeccion("cuentas", CUENTAS_DEMO);
const guardarCuentas = (lista) => guardarColeccion("cuentas", lista);

// misma politica que el backend: 12 a 72 caracteres con letras y numeros
function validarPassword(password = "") {
  if (password.length < 12) throw errorDemo(400, "La contraseña debe tener al menos 12 caracteres.");
  if (password.length > 72) throw errorDemo(400, "La contraseña no puede superar 72 caracteres.");
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    throw errorDemo(400, "La contraseña debe incluir letras y numeros.");
  }
}

export default [
  ruta("GET", "/api/v1/auth/me", ({ usuario }) => ({ token: null, usuario })),

  ruta("POST", "/api/v1/auth/logout", () => ({ mensaje: "Sesion cerrada en todos los dispositivos (simulado en el modo demo)." })),

  ruta("PUT", "/api/v1/auth/password", ({ body, usuario }) => {
    validarPassword(body.passwordNueva);
    return { mensaje: "Contraseña actualizada (simulado: el modo demo no guarda contraseñas).", token: null, usuario };
  }),

  ruta("GET", "/api/v1/usuarios", ({ usuario }) => {
    exigirRol(usuario, "ADMIN");
    const usuarios = leerCuentas();
    return { total: usuarios.length, usuarios };
  }),

  ruta("POST", "/api/v1/usuarios", ({ body, usuario }) => {
    exigirRol(usuario, "ADMIN");
    validarPassword(body.password);
    const correo = String(body.correo || "").trim().toLowerCase();
    if (leerCuentas().some((c) => c.correo === correo)) throw errorDemo(409, "Ya existe una cuenta con ese correo.");

    // la contraseña nunca se guarda: solo se valida
    const cuenta = { id: idDemo("usr"), nombre: body.nombre, correo, rol: body.rol, cargo: body.cargo, creadoEn: new Date().toISOString() };
    guardarCuentas([...leerCuentas(), cuenta]);
    return { mensaje: "Cuenta creada correctamente.", usuario: cuenta };
  }),

  ruta("DELETE", "/api/v1/usuarios/:id", ({ params, usuario }) => {
    exigirRol(usuario, "ADMIN");
    if (params.id === usuario.id) throw errorDemo(400, "No puedes eliminar tu propia cuenta.");
    const cuenta = leerCuentas().find((c) => c.id === params.id);
    if (!cuenta) throw noEncontrado("Cuenta no encontrada.");
    guardarCuentas(leerCuentas().filter((c) => c.id !== cuenta.id));
    return { mensaje: `Cuenta de ${cuenta.nombre} eliminada.` };
  }),
];
