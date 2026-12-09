// rutas demo de los datos del club (tabla, noticias, estado de fuentes y sincronizacion).
// el demo intenta refrescar tabla y noticias desde el snapshot publico del backend (solo lectura, sin sesion);
// si el servidor esta dormido o no responde a tiempo usa los datos de ejemplo y nunca bloquea la pantalla.

import { TABLA_DEMO, NOTICIAS_DEMO } from "../../data/clubData";
import { ruta, exigirRol } from "../ayudas";

const ESPERA_SNAPSHOT_MS = 1200;
const META_DEMO = { fuente: "Datos de ejemplo", origen: "demo", actualizadoEn: null };

let snapshot = null;
let descarga = null;

// pide el snapshot una sola vez por visita; las pantallas no esperan mas de 1.2 segundos por el
async function obtenerSnapshot() {
  if (import.meta.env?.MODE === "test") return null;

  if (!descarga) {
    descarga = import("../../services/api")
      .then(({ URL_BASE }) => fetch(`${URL_BASE}/api/v1/publico/snapshot`, { signal: AbortSignal.timeout(20000) }))
      .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
      .then((datos) => {
        snapshot = datos?.ok ? datos : null;
      })
      .catch(() => {
        // el backend esta dormido o sin conexion: se sigue con los datos de ejemplo
      });
  }

  await Promise.race([descarga, new Promise((resolver) => setTimeout(resolver, ESPERA_SNAPSHOT_MS))]);
  return snapshot;
}

export default [
  ruta("GET", "/api/v1/club/tabla", async () => {
    const real = await obtenerSnapshot();
    const tabla = real?.tabla?.length ? real.tabla : TABLA_DEMO;
    return { total: tabla.length, tabla, meta: real?.tabla?.length ? real.meta.tabla : META_DEMO };
  }),

  ruta("GET", "/api/v1/club/noticias", async () => {
    const real = await obtenerSnapshot();
    const noticias = real?.noticias?.length ? real.noticias : NOTICIAS_DEMO;
    return { total: noticias.length, noticias, meta: real?.noticias?.length ? real.meta.noticias : META_DEMO };
  }),

  ruta("GET", "/api/v1/club/estado", ({ usuario }) => {
    exigirRol(usuario, "ADMIN");
    const circuito = { abierto: false, fallosSeguidos: 0, reintentaEn: null };
    return {
      fuentes: {
        espn: { nombre: "ESPN", limiteDiario: 200, tope: 160, usadas: 9, disponibles: 151, circuito },
        noticias: { nombre: "Google News", limiteDiario: 50, tope: 40, usadas: 3, disponibles: 37, circuito },
      },
      cache: [],
    };
  }),

  ruta("POST", "/api/v1/club/sincronizar", ({ usuario }) => {
    exigirRol(usuario, "ADMIN");
    return {
      mensaje: "Sincronizacion simulada: el modo demo no modifica datos reales.",
      plantel: { actualizados: 0, creados: 0, omitidos: [], sinVinculo: [], meta: META_DEMO },
      partidos: { actualizados: 0, creados: 0, ejemplosRetirados: 0, meta: META_DEMO },
    };
  }),
];
