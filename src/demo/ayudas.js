// piezas compartidas por las rutas del modo demo: definicion de rutas y errores con codigo http,
// con la misma forma que usa el backend real para que las pantallas no noten la diferencia.

// ruta("GET", "/api/v1/jugadores/:id", ({ params, body, query, usuario }) => ({ jugador }))
export const ruta = (metodo, patron, manejar) => ({ metodo, partes: patron.split("/"), manejar });

export const errorDemo = (status, mensaje) => Object.assign(new Error(mensaje), { status });

export const noEncontrado = (mensaje) => errorDemo(404, mensaje);

// compara "/api/v1/jugadores/jug-1" con el patron y devuelve { id: "jug-1" } o null
export function coincidir(partes, camino) {
  const trozos = camino.split("/");
  if (trozos.length !== partes.length) return null;

  const params = {};
  for (let i = 0; i < partes.length; i += 1) {
    if (partes[i].startsWith(":")) params[partes[i].slice(1)] = decodeURIComponent(trozos[i]);
    else if (partes[i] !== trozos[i]) return null;
  }
  return params;
}

// el backend responde 403 cuando el rol no alcanza; el demo hace lo mismo
export function exigirRol(usuario, ...roles) {
  if (!roles.includes(usuario?.rol)) throw errorDemo(403, "No tienes permiso para realizar esta accion.");
}
