// rutas demo del calendario y fixture. imitan a partidosService del backend.

import { PARTIDOS_INICIALES } from "../../data/calendarioData";
import { leerColeccion, guardarColeccion, idDemo } from "../almacen";
import { ruta, noEncontrado, exigirRol } from "../ayudas";

export const leerPartidos = () => leerColeccion("partidos", PARTIDOS_INICIALES);
const guardarPartidos = (lista) => guardarColeccion("partidos", lista);

// mismos valores por defecto que entrega el backend al leer un partido
const formatear = (partido) => ({
  ...partido,
  rivalEscudoColor: partido.rivalEscudoColor || "#334155",
  goleadores: partido.goleadores || [],
  goleadoresRival: partido.goleadoresRival || [],
  estadisticas: partido.estadisticas || null,
});

function buscarPartido(id) {
  const partido = leerPartidos().find((p) => p.id === id);
  if (!partido) throw noEncontrado("Partido no encontrado.");
  return partido;
}

// proximos del mas cercano al mas lejano; anteriores del mas reciente al mas antiguo
function listar(tipo) {
  const partidos = leerPartidos();
  if (tipo === "proximo") return partidos.filter((p) => p.tipo === tipo).sort((a, b) => a.fecha.localeCompare(b.fecha));
  if (tipo === "anterior") return partidos.filter((p) => p.tipo === tipo).sort((a, b) => b.fecha.localeCompare(a.fecha));
  return partidos;
}

export default [
  ruta("GET", "/api/v1/partidos", ({ query }) => {
    const partidos = listar(query.tipo).map(formatear);
    return { total: partidos.length, partidos };
  }),

  ruta("GET", "/api/v1/partidos/:id", ({ params }) => ({ partido: formatear(buscarPartido(params.id)) })),

  ruta("POST", "/api/v1/partidos", ({ body, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const { id, ...datos } = body; // eslint-disable-line no-unused-vars
    const partido = {
      tipo: "proximo",
      ...datos,
      id: idDemo("part"),
      siglaRival: datos.siglaRival || datos.rival.replace(/\s+/g, "").slice(0, 3).toUpperCase(),
      estado: datos.estado || "Programado",
      arbitro: datos.arbitro || "Por confirmar",
    };
    guardarPartidos([...leerPartidos(), partido]);
    return { mensaje: "Partido programado correctamente.", partido: formatear(partido) };
  }),

  ruta("PUT", "/api/v1/partidos/:id", ({ params, body, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const actual = buscarPartido(params.id);
    const partido = { ...actual, ...body, id: actual.id };
    guardarPartidos(leerPartidos().map((p) => (p.id === actual.id ? partido : p)));
    return { mensaje: "Partido actualizado.", partido: formatear(partido) };
  }),

  ruta("DELETE", "/api/v1/partidos/:id", ({ params, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const partido = buscarPartido(params.id);
    guardarPartidos(leerPartidos().filter((p) => p.id !== partido.id));
    return { mensaje: `Partido ante ${partido.rival} eliminado.` };
  }),
];
