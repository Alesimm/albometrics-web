// rutas demo del plantel (v1 y v2) y de las directrices tacticas. imitan a jugadoresService del backend.

import { PLANTEL_INICIAL, DIRECTRICES_INICIALES } from "../../data/plantelData";
import { leerColeccion, guardarColeccion, idDemo } from "../almacen";
import { ruta, errorDemo, noEncontrado, exigirRol } from "../ayudas";

export const leerJugadores = () => leerColeccion("jugadores", PLANTEL_INICIAL);
export const guardarJugadores = (lista) => guardarColeccion("jugadores", lista);

const leerDirectrices = () => leerColeccion("directrices", DIRECTRICES_INICIALES);
const guardarDirectrices = (lista) => guardarColeccion("directrices", lista);

const porDorsal = (lista) => [...lista].sort((a, b) => a.dorsal - b.dorsal);

function buscarJugador(id) {
  const jugador = leerJugadores().find((j) => j.id === id);
  if (!jugador) throw noEncontrado("Jugador no encontrado.");
  return jugador;
}

function validarDorsalLibre(dorsal, excluirId = "") {
  if (leerJugadores().some((j) => j.dorsal === dorsal && j.id !== excluirId)) {
    throw errorDemo(400, `El dorsal ${dorsal} ya esta ocupado.`);
  }
}

// convierte a numero los campos que el formulario envia como texto
const normalizar = ({ id, ...datos }) => ({ // eslint-disable-line no-unused-vars
  ...datos,
  ...(datos.dorsal !== undefined ? { dorsal: Number(datos.dorsal) } : {}),
  ...(datos.edad !== undefined ? { edad: Number(datos.edad) } : {}),
  ...(datos.partidos !== undefined ? { partidos: Number(datos.partidos) || 0 } : {}),
});

const fechaCortaHoy = () => new Date().toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" });

export default [
  ruta("GET", "/api/v1/jugadores", () => {
    const jugadores = porDorsal(leerJugadores());
    return { total: jugadores.length, jugadores };
  }),

  ruta("GET", "/api/v2/jugadores", () => {
    const directrices = leerDirectrices();
    const jugadores = porDorsal(leerJugadores()).map((jugador) => {
      const suyas = directrices.filter((d) => d.jugadorId === jugador.id);
      const suma = suyas.reduce((acc, d) => acc + Number(d.calificacion || 0), 0);
      return {
        ...jugador,
        totalDirectrices: suyas.length,
        promedioCalificacion: suyas.length > 0 ? Number((suma / suyas.length).toFixed(1)) : 0,
        directrices: suyas,
      };
    });
    return { version: "v2", total: jugadores.length, jugadores };
  }),

  ruta("GET", "/api/v1/jugadores/:id", ({ params }) => ({ jugador: buscarJugador(params.id) })),

  ruta("POST", "/api/v1/jugadores", ({ body, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const datos = normalizar(body);
    validarDorsalLibre(datos.dorsal);
    const jugador = { partidos: 0, ...datos, id: idDemo("jug") };
    guardarJugadores([...leerJugadores(), jugador]);
    return { mensaje: "Jugador fichado correctamente.", jugador };
  }),

  ruta("PUT", "/api/v1/jugadores/:id", ({ params, body, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const actual = buscarJugador(params.id);
    const cambios = normalizar(body);
    if (cambios.dorsal !== undefined && cambios.dorsal !== actual.dorsal) validarDorsalLibre(cambios.dorsal, actual.id);
    const jugador = { ...actual, ...cambios };
    guardarJugadores(leerJugadores().map((j) => (j.id === actual.id ? jugador : j)));
    return { mensaje: "Jugador actualizado correctamente.", jugador };
  }),

  ruta("DELETE", "/api/v1/jugadores/:id", ({ params, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const jugador = buscarJugador(params.id);
    guardarJugadores(leerJugadores().filter((j) => j.id !== jugador.id));
    guardarDirectrices(leerDirectrices().filter((d) => d.jugadorId !== jugador.id));
    return { mensaje: `Jugador ${jugador.nombre} dado de baja.` };
  }),

  ruta("GET", "/api/v1/jugadores/:id/directrices", ({ params }) => {
    const jugador = buscarJugador(params.id);
    const directrices = leerDirectrices().filter((d) => d.jugadorId === jugador.id);
    return { total: directrices.length, directrices };
  }),

  ruta("POST", "/api/v1/jugadores/:id/directrices", ({ params, body, usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    const jugador = buscarJugador(params.id);
    const directriz = {
      id: idDemo("dir"),
      jugadorId: jugador.id,
      jugadorNombre: jugador.nombre,
      area: body.area,
      prioridad: body.prioridad,
      calificacion: Number(body.calificacion),
      indicacion: body.indicacion,
      fecha: fechaCortaHoy(),
    };
    guardarDirectrices([directriz, ...leerDirectrices()]);
    return { mensaje: "Directriz registrada.", directriz };
  }),

  ruta("PUT", "/api/v1/directrices/:id", ({ params, body, usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    const actual = leerDirectrices().find((d) => d.id === params.id);
    if (!actual) throw noEncontrado("Directriz no encontrada.");
    const { area, prioridad, calificacion, indicacion } = body;
    const directriz = {
      ...actual,
      ...(area !== undefined ? { area } : {}),
      ...(prioridad !== undefined ? { prioridad } : {}),
      ...(calificacion !== undefined ? { calificacion: Number(calificacion) } : {}),
      ...(indicacion !== undefined ? { indicacion } : {}),
    };
    guardarDirectrices(leerDirectrices().map((d) => (d.id === actual.id ? directriz : d)));
    return { mensaje: "Directriz actualizada.", directriz };
  }),

  ruta("DELETE", "/api/v1/directrices/:id", ({ params, usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    if (!leerDirectrices().some((d) => d.id === params.id)) throw noEncontrado("Directriz no encontrada.");
    guardarDirectrices(leerDirectrices().filter((d) => d.id !== params.id));
    return { mensaje: "Directriz eliminada." };
  }),
];
