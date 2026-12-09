// rutas demo de la mesa de ayuda. imitan a soporteService del backend, incluida la privacidad:
// solo ADMIN ve todos los tickets; el resto de los roles ve unicamente los que creo en esta visita.

import { TICKETS_INICIALES } from "../../data/soporteData";
import { leerColeccion, guardarColeccion, idDemo, hoyIso } from "../almacen";
import { ruta, errorDemo, noEncontrado, exigirRol } from "../ayudas";

const RESPUESTA_INICIAL = "Ticket recibido en cola de atención. Asignado a especialista de Mesa de Ayuda.";

const ESTADOS_TICKET = ["Abierto", "En Revisión", "Resuelto"];

// campos que acepta el backend al crear un ticket: cualquier otro se descarta
const CAMPOS_TICKET = ["nombreSolicitante", "email", "departamento", "categoria", "prioridad", "asunto", "descripcion"];

const soloCamposConocidos = (body) =>
  Object.fromEntries(CAMPOS_TICKET.filter((campo) => body[campo] !== undefined).map((campo) => [campo, body[campo]]));

const leerTickets = () => leerColeccion("tickets", TICKETS_INICIALES);
const guardarTickets = (lista) => guardarColeccion("tickets", lista);

// el rol que creo el ticket es interno: no se entrega a la pantalla
const formatear = ({ creadoPor, ...ticket }) => ticket; // eslint-disable-line no-unused-vars

function buscarTicket(id) {
  const ticket = leerTickets().find((t) => t.id === id);
  if (!ticket) throw noEncontrado("Ticket no encontrado.");
  return ticket;
}

export default [
  ruta("GET", "/api/v1/soporte", ({ query, usuario }) => {
    const tickets = leerTickets()
      .filter((t) => usuario?.rol === "ADMIN" || t.creadoPor === usuario?.rol)
      .filter((t) => !query.estado || t.estado === query.estado)
      .map(formatear);
    return { total: tickets.length, tickets };
  }),

  ruta("POST", "/api/v1/soporte", ({ body, usuario }) => {
    const datos = soloCamposConocidos(body);
    const ticket = {
      departamento: "General",
      categoria: "Incidencia Técnica",
      prioridad: "Media",
      ...datos,
      id: idDemo("tk"),
      creadoPor: usuario?.rol,
      email: datos.email || usuario?.correo,
      fecha: hoyIso(),
      estado: "Abierto",
      respuestaTecnica: RESPUESTA_INICIAL,
    };
    guardarTickets([ticket, ...leerTickets()]);
    return { mensaje: "Ticket de soporte registrado correctamente.", ticket: formatear(ticket) };
  }),

  ruta("PATCH", "/api/v1/soporte/:id/estado", ({ params, body, usuario }) => {
    exigirRol(usuario, "ADMIN");
    if (!ESTADOS_TICKET.includes(body.estado)) {
      throw errorDemo(400, "El estado debe ser Abierto, En Revisión o Resuelto.");
    }
    const actual = buscarTicket(params.id);
    const ticket = {
      ...actual,
      estado: body.estado,
      ...(body.respuestaTecnica !== undefined ? { respuestaTecnica: body.respuestaTecnica } : {}),
    };
    guardarTickets(leerTickets().map((t) => (t.id === actual.id ? ticket : t)));
    return { mensaje: "Estado del ticket actualizado.", ticket: formatear(ticket) };
  }),

  ruta("DELETE", "/api/v1/soporte/:id", ({ params, usuario }) => {
    exigirRol(usuario, "ADMIN");
    const ticket = buscarTicket(params.id);
    guardarTickets(leerTickets().filter((t) => t.id !== ticket.id));
    return { mensaje: "Ticket eliminado." };
  }),
];
