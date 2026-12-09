// adaptador del modo demo visual: responde las mismas rutas que la api real, pero con datos
// de ejemplo guardados en sessionStorage. no hace ninguna peticion de escritura al servidor,
// por eso el demo abre al instante aunque el backend este dormido.

import { obtenerUsuario } from "../data/authData";
import { coincidir, errorDemo } from "./ayudas";
import rutasJugadores from "./rutas/jugadores";
import rutasPartidos from "./rutas/partidos";
import rutasFormaciones from "./rutas/formaciones";
import rutasMedico from "./rutas/medico";
import rutasSoporte from "./rutas/soporte";
import rutasClub from "./rutas/club";
import rutasCuentas from "./rutas/cuentas";

const RUTAS = [
  ...rutasJugadores,
  ...rutasPartidos,
  ...rutasFormaciones,
  ...rutasMedico,
  ...rutasSoporte,
  ...rutasClub,
  ...rutasCuentas,
];

export async function responderDemo(rutaCompleta, metodo = "GET", body = null) {
  const [camino, consulta = ""] = rutaCompleta.split("?");

  for (const definicion of RUTAS) {
    if (definicion.metodo !== metodo) continue;
    const params = coincidir(definicion.partes, camino);
    if (!params) continue;

    const respuesta = await definicion.manejar({
      params,
      body: body || {},
      query: Object.fromEntries(new URLSearchParams(consulta)),
      usuario: obtenerUsuario(),
    });
    // se entrega una copia para que la pantalla no pueda modificar el almacen por accidente
    return structuredClone({ ok: true, ...respuesta });
  }

  throw errorDemo(404, "Esta accion no esta disponible en el modo demo.");
}
