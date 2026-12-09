// rutas demo del centro medico. imitan a medicoService del backend: los datos del jugador salen
// del plantel y su estado se sincroniza ("En recuperación" con una baja activa, si no "Disponible").

import { REGISTROS_MEDICOS_INICIALES } from "../../data/medicoData";
import { leerColeccion, guardarColeccion, idDemo, hoyIso } from "../almacen";
import { ruta, noEncontrado, exigirRol } from "../ayudas";
import { leerJugadores, guardarJugadores } from "./jugadores";

const ALTA = "Alta Médica";

// campos que acepta el backend; cualquier otro se descarta, igual que hace su validador
const CAMPOS = [
  "jugadorId", "tipoLesion", "diagnostico", "gravedad", "fechaIngreso", "diasRecuperacion",
  "diasRestantes", "fase", "estado", "medicoTratante", "observaciones",
];
const NUMERICOS = ["diasRecuperacion", "diasRestantes"];

// deja solo los campos conocidos que vienen en el cuerpo y convierte los dias a numero
function limpiarCampos(body = {}) {
  const datos = {};
  for (const campo of CAMPOS) {
    if (body[campo] === undefined) continue;
    datos[campo] = NUMERICOS.includes(campo) ? Number(body[campo]) : body[campo];
  }
  return datos;
}

const leerRegistros = () => leerColeccion("medico", REGISTROS_MEDICOS_INICIALES);
const guardarRegistros = (lista) => guardarColeccion("medico", lista);

function buscarRegistro(id) {
  const registro = leerRegistros().find((r) => r.id === id);
  if (!registro) throw noEncontrado("Ficha medica no encontrada.");
  return registro;
}

function datosDelJugador(jugadorId) {
  const jugador = leerJugadores().find((j) => j.id === jugadorId);
  if (!jugador) throw noEncontrado("El jugador indicado no existe en el plantel.");
  return { jugadorId: jugador.id, jugadorNombre: jugador.nombre, dorsal: jugador.dorsal, posicion: jugador.posicion };
}

function sincronizarEstadoJugador(jugadorId) {
  const bajaActiva = leerRegistros().some((r) => r.jugadorId === jugadorId && r.estado !== ALTA);
  const estado = bajaActiva ? "En recuperación" : "Disponible";
  guardarJugadores(leerJugadores().map((j) => (j.id === jugadorId ? { ...j, estado } : j)));
}

export default [
  ruta("GET", "/api/v1/medico", ({ usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    const registros = leerRegistros();
    return { total: registros.length, registros };
  }),

  ruta("POST", "/api/v1/medico", ({ body, usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    const datos = limpiarCampos(body);
    const diasRecuperacion = datos.diasRecuperacion ?? 14;
    const registro = {
      fase: "Evaluación Inicial",
      estado: "Baja Activa",
      observaciones: "",
      ...datos,
      ...datosDelJugador(datos.jugadorId),
      id: idDemo("med"),
      fechaIngreso: datos.fechaIngreso || hoyIso(),
      diasRecuperacion,
      diasRestantes: datos.diasRestantes ?? diasRecuperacion,
    };
    guardarRegistros([registro, ...leerRegistros()]);
    sincronizarEstadoJugador(registro.jugadorId);
    return { mensaje: "Ficha medica registrada.", registro };
  }),

  ruta("PUT", "/api/v1/medico/:id", ({ params, body, usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    const actual = buscarRegistro(params.id);
    const cambios = limpiarCampos(body);
    const datosJugador = cambios.jugadorId !== undefined ? datosDelJugador(cambios.jugadorId) : {};
    const registro = { ...actual, ...cambios, ...datosJugador };
    guardarRegistros(leerRegistros().map((r) => (r.id === actual.id ? registro : r)));
    sincronizarEstadoJugador(registro.jugadorId);
    if (actual.jugadorId !== registro.jugadorId) sincronizarEstadoJugador(actual.jugadorId);
    return { mensaje: "Ficha medica actualizada.", registro };
  }),

  ruta("PATCH", "/api/v1/medico/:id/alta", ({ params, usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    const actual = buscarRegistro(params.id);
    const registro = { ...actual, fase: ALTA, estado: ALTA, diasRestantes: 0 };
    guardarRegistros(leerRegistros().map((r) => (r.id === actual.id ? registro : r)));
    sincronizarEstadoJugador(registro.jugadorId);
    return { mensaje: `Alta medica otorgada a ${registro.jugadorNombre}.`, registro };
  }),

  ruta("DELETE", "/api/v1/medico/:id", ({ params, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const registro = buscarRegistro(params.id);
    guardarRegistros(leerRegistros().filter((r) => r.id !== registro.id));
    sincronizarEstadoJugador(registro.jugadorId);
    return { mensaje: "Ficha medica eliminada." };
  }),
];
