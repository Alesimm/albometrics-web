// rutas demo de la pizarra tactica. imitan a formacionesService del backend.

import { FORMACIONES_OFICIALES } from "../../data/formacionesData";
import { leerColeccion, guardarColeccion, idDemo } from "../almacen";
import { ruta, noEncontrado, exigirRol } from "../ayudas";

const leerFormaciones = () => leerColeccion("formaciones", FORMACIONES_OFICIALES);
const guardarFormaciones = (lista) => guardarColeccion("formaciones", lista);

function buscarFormacion(id) {
  const formacion = leerFormaciones().find((f) => f.id === id);
  if (!formacion) throw noEncontrado("Formacion no encontrada.");
  return formacion;
}

// solo se aceptan los campos editables (igual que el validador del backend)
const CAMPOS = ["nombre", "descripcion", "alturaBloque", "anchuraEquipo", "intensidadPresion", "ritmoPosesion", "titulares", "suplentes"];
const camposEditables = (body) => Object.fromEntries(CAMPOS.filter((c) => body[c] !== undefined).map((c) => [c, body[c]]));

export default [
  ruta("GET", "/api/v1/formaciones", () => {
    const formaciones = leerFormaciones();
    return { total: formaciones.length, formaciones };
  }),

  ruta("POST", "/api/v1/formaciones", ({ body, usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    const formacion = {
      alturaBloque: 60,
      anchuraEquipo: 60,
      intensidadPresion: 65,
      ritmoPosesion: 55,
      titulares: [],
      suplentes: [],
      ...camposEditables(body),
      id: idDemo("form"),
      esOficial: false,
    };
    guardarFormaciones([...leerFormaciones(), formacion]);
    return { mensaje: "Formacion tactica guardada.", formacion };
  }),

  ruta("PUT", "/api/v1/formaciones/:id", ({ params, body, usuario }) => {
    exigirRol(usuario, "ADMIN", "CUERPO_TECNICO");
    const actual = buscarFormacion(params.id);
    const formacion = { ...actual, ...camposEditables(body) };
    guardarFormaciones(leerFormaciones().map((f) => (f.id === actual.id ? formacion : f)));
    return { mensaje: "Formacion actualizada.", formacion };
  }),

  ruta("DELETE", "/api/v1/formaciones/:id", ({ params, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const formacion = buscarFormacion(params.id);
    guardarFormaciones(leerFormaciones().filter((f) => f.id !== formacion.id));
    return { mensaje: "Formacion eliminada." };
  }),
];
