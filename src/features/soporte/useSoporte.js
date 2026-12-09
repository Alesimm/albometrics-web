import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { puedeEliminarRegistros } from "../../data/authData";
import { api } from "../../services/api";
import { useRecurso } from "../../hooks/useRecurso";
import { idVisible } from "./ticketsConfig";

const sinMensaje = { texto: "", esError: false };

// estado y acciones de la mesa de ayuda: tickets, filtros, mensajes y permisos
export function useSoporte() {
  // tickets desde /api/v1/soporte: ADMIN recibe todos, el resto de los roles solo los que creo
  const {
    datos: tickets,
    cargando,
    error,
    recargar,
    actualizar: setTickets,
  } = useRecurso("soporte", "/api/v1/soporte", (res) => res.tickets);
  const esAdmin = puedeEliminarRegistros();

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroCategoria, setFiltroCategoria] = useState("todos");

  // ticket seleccionado para ver respuesta tecnica detallada
  const [ticketDetalleId, setTicketDetalleId] = useState(null);

  // confirmacion inline de eliminacion
  const [confirmarEliminarId, setConfirmarEliminarId] = useState(null);

  // ticket recien generado y mensaje de feedback superior
  const [ticketGenerado, setTicketGenerado] = useState(null);
  const [mensaje, setMensaje] = useState(sinMensaje);

  // un solo timer: un mensaje nuevo cancela el borrado del anterior
  const timerMensajeRef = useRef(null);

  // los avisos de exito se borran solos; los errores quedan hasta que se cierran
  const mostrarMensaje = useCallback((texto, esError = false) => {
    if (timerMensajeRef.current) clearTimeout(timerMensajeRef.current);
    setMensaje({ texto, esError });
    timerMensajeRef.current = esError ? null : setTimeout(() => setMensaje(sinMensaje), 3500);
  }, []);

  const cerrarMensaje = useCallback(() => {
    if (timerMensajeRef.current) clearTimeout(timerMensajeRef.current);
    setMensaje(sinMensaje);
  }, []);

  // limpia el timer al salir de la vista
  useEffect(() => {
    return () => {
      if (timerMensajeRef.current) clearTimeout(timerMensajeRef.current);
    };
  }, []);

  // crea el ticket y devuelve el que arma el servidor (id, fecha, estado y respuesta inicial).
  // si falla lanza el error para que el formulario lo muestre junto al boton de envio.
  const crearTicket = async (datosEnvio) => {
    const res = await api.post("/api/v1/soporte", datosEnvio);
    const nuevo = res.ticket;

    // si la lista aun no esta cargada se vuelve a pedir completa en vez de dejarla solo con el nuevo
    if (cargando || error) recargar();
    else setTickets((prev) => [nuevo, ...prev]);

    setTicketGenerado(nuevo);
    mostrarMensaje(`Ticket ${idVisible(nuevo.id)} generado exitosamente en la Mesa de Ayuda.`);
    return nuevo;
  };

  // cambia el estado (solo admin): "Abierto" | "En Revisión" | "Resuelto"
  const cambiarEstado = async (id, nuevoEstado) => {
    if (!esAdmin) return;

    try {
      const res = await api.patch(`/api/v1/soporte/${id}/estado`, { estado: nuevoEstado });
      setTickets((prev) => prev.map((t) => (t.id === id ? res.ticket : t)));
    } catch (errorEstado) {
      mostrarMensaje(errorEstado.message, true);
      return;
    }

    mostrarMensaje(`Estado del ticket actualizado a "${nuevoEstado}".`);
  };

  // elimina el ticket ya confirmado inline (solo admin)
  const eliminarTicket = async (id) => {
    if (!esAdmin) return;

    try {
      await api.delete(`/api/v1/soporte/${id}`);
    } catch (errorBaja) {
      mostrarMensaje(errorBaja.message, true);
      return;
    }

    setTickets((prev) => prev.filter((t) => t.id !== id));
    setConfirmarEliminarId(null);
    if (ticketDetalleId === id) setTicketDetalleId(null);
    if (ticketGenerado?.id === id) setTicketGenerado(null);
    mostrarMensaje("Ticket eliminado del registro de soporte.");
  };

  const limpiarFiltros = () => {
    setFiltroEstado("todos");
    setFiltroCategoria("todos");
    setBusqueda("");
  };

  // filtrado reactivo de tickets (tolera campos de texto ausentes)
  const ticketsFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const contiene = (valor) => String(valor ?? "").toLowerCase().includes(q);

    return tickets.filter((ticket) => {
      const coincideEstado = filtroEstado === "todos" || ticket.estado === filtroEstado;
      const coincideCategoria = filtroCategoria === "todos" || ticket.categoria === filtroCategoria;
      const coincideTexto =
        !q ||
        contiene(ticket.asunto) ||
        contiene(ticket.nombreSolicitante) ||
        contiene(ticket.id) ||
        contiene(ticket.departamento);

      return coincideEstado && coincideCategoria && coincideTexto;
    });
  }, [tickets, busqueda, filtroEstado, filtroCategoria]);

  // contadores de los kpis: se calculan sobre lo que este rol realmente ve
  const metricas = useMemo(
    () => ({
      total: tickets.length,
      resueltos: tickets.filter((t) => t.estado === "Resuelto").length,
      abiertos: tickets.filter((t) => t.estado === "Abierto").length,
      enRevision: tickets.filter((t) => t.estado === "En Revisión").length,
    }),
    [tickets]
  );

  return {
    tickets,
    ticketsFiltrados,
    metricas,
    cargando,
    error,
    recargar,
    esAdmin,
    busqueda,
    setBusqueda,
    filtroEstado,
    setFiltroEstado,
    filtroCategoria,
    setFiltroCategoria,
    hayFiltros: filtroEstado !== "todos" || filtroCategoria !== "todos" || Boolean(busqueda),
    limpiarFiltros,
    ticketDetalleId,
    setTicketDetalleId,
    confirmarEliminarId,
    setConfirmarEliminarId,
    ticketGenerado,
    setTicketGenerado,
    mensaje,
    cerrarMensaje,
    crearTicket,
    cambiarEstado,
    eliminarTicket,
  };
}
