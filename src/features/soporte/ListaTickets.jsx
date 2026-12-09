import { CATEGORIAS_DISPONIBLES, ESTADOS_TICKET, colorPrioridad, colorEstado, idVisible } from "./ticketsConfig";

const SELECT_FILTRO = "bg-[#0a0a0a] border border-white/10 px-2.5 py-1 text-xs text-neutral-300 focus:outline-none focus:border-white/40";

// tarjeta de un ticket. tolera campos opcionales ausentes (correo, fecha, respuesta) sin mostrar huecos raros
const TarjetaTicket = ({ ticket, detalleAbierto, esAdmin, onAlternarDetalle, onCambiarEstado, onPedirEliminar }) => (
  <article className="border border-white/10 bg-[#0a0a0a]/90 p-4 space-y-3 hover:border-white/30 transition-colors">
    <div className="flex items-start justify-between gap-2 flex-wrap">
      <div className="space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono font-black text-white px-2 py-0.5 bg-white/5 border border-white/10">
            #{idVisible(ticket.id)}
          </span>
          {ticket.prioridad && (
            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 border ${colorPrioridad(ticket.prioridad)}`}>
              {ticket.prioridad}
            </span>
          )}
          {ticket.estado && (
            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 border ${colorEstado(ticket.estado)}`}>
              {ticket.estado}
            </span>
          )}
          {ticket.fecha && <span className="text-[10px] text-neutral-500">{ticket.fecha}</span>}
        </div>
        <h3 className="text-sm font-black text-white uppercase tracking-wider pt-1">
          {ticket.asunto || "Sin asunto"}
        </h3>
      </div>
    </div>

    {ticket.descripcion && (
      <p className="text-xs text-neutral-300 leading-relaxed">{ticket.descripcion}</p>
    )}

    <div className="flex items-center justify-between text-[10px] text-neutral-400 border-t border-white/5 pt-2 flex-wrap gap-2">
      <div>
        <span>
          Solicitado por: <strong className="text-white">{ticket.nombreSolicitante || "Sin nombre"}</strong>
          {ticket.departamento ? ` (${ticket.departamento})` : ""}
        </span>
      </div>
      {ticket.email && <span className="text-neutral-500">{ticket.email}</span>}
    </div>

    {/* respuesta tecnica expandible */}
    {detalleAbierto && (
      <div className="bg-white/2 border border-white/10 p-3 space-y-1 text-xs animate-fade-in">
        <span className="text-[9px] font-bold uppercase tracking-widest text-emerald-400 block">
          Respuesta de Mesa de Ayuda
        </span>
        <p className="text-neutral-300 text-[11px] leading-relaxed">
          {ticket.respuestaTecnica || "El equipo de soporte aún no ha registrado una respuesta para este ticket."}
        </p>
      </div>
    )}

    {/* barra de acciones del ticket */}
    <div className="flex items-center justify-between border-t border-white/5 pt-2 flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onAlternarDetalle(ticket.id)}
        className="text-[10px] uppercase font-bold text-neutral-400 hover:text-white underline cursor-pointer"
      >
        {detalleAbierto ? "Ocultar Respuesta" : "Ver Respuesta Técnica"}
      </button>

      {/* cambiar estado y eliminar: solo admin */}
      {esAdmin && (
        <div className="flex items-center gap-2">
          {ticket.estado !== "Resuelto" ? (
            <button
              type="button"
              onClick={() => onCambiarEstado(ticket.id, "Resuelto")}
              className="text-[9px] uppercase font-bold text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 hover:border-emerald-500 px-2 py-1 bg-emerald-500/5 cursor-pointer"
            >
              Marcar Resuelto
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onCambiarEstado(ticket.id, "En Revisión")}
              className="text-[9px] uppercase font-bold text-amber-400 hover:text-amber-300 border border-amber-500/30 hover:border-amber-500 px-2 py-1 bg-amber-500/5 cursor-pointer"
            >
              Reabrir Caso
            </button>
          )}

          <button
            type="button"
            onClick={() => onPedirEliminar(ticket.id)}
            className="text-[9px] uppercase font-bold text-rose-400 hover:text-rose-300 px-2 py-1 border border-rose-500/20 hover:border-rose-500/50 cursor-pointer"
          >
            Eliminar
          </button>
        </div>
      )}
    </div>
  </article>
);

// aviso cuando no hay nada que listar: distingue "sin tickets" de "los filtros no calzan"
const SinTickets = ({ hayTickets, esAdmin }) => {
  let titulo = "No se encontraron tickets con los criterios de búsqueda";
  let detalle = "Prueba cambiando los filtros de categoría o estado.";

  if (!hayTickets && esAdmin) {
    titulo = "Aún no hay tickets en la mesa de ayuda";
    detalle = "Cuando alguien registre una solicitud aparecerá en este historial.";
  } else if (!hayTickets) {
    // un rol no administrador parte con la lista vacia: solo ve lo que el mismo envia
    titulo = "Aún no has enviado solicitudes";
    detalle =
      "Aquí verás solo tus propias solicitudes, con su estado y la respuesta del equipo de soporte. Por privacidad no se muestran los tickets de otras personas.";
  }

  return (
    <div className="border border-white/10 bg-[#0a0a0a]/80 p-8 text-center space-y-2">
      <p className="text-white text-xs font-bold uppercase tracking-wider">{titulo}</p>
      <p className="text-neutral-500 text-[11px] leading-relaxed max-w-md mx-auto">{detalle}</p>
      {!hayTickets && !esAdmin && (
        <p className="text-neutral-400 text-[10px] uppercase font-bold tracking-widest pt-2">
          Completa el formulario para registrar tu primer ticket
        </p>
      )}
    </div>
  );
};

// filtros, confirmacion de eliminacion y tarjetas del historial. recibe todo desde useSoporte.
const ListaTickets = ({ soporte }) => {
  const {
    tickets,
    ticketsFiltrados,
    esAdmin,
    busqueda,
    setBusqueda,
    filtroEstado,
    setFiltroEstado,
    filtroCategoria,
    setFiltroCategoria,
    hayFiltros,
    limpiarFiltros,
    ticketDetalleId,
    setTicketDetalleId,
    confirmarEliminarId,
    setConfirmarEliminarId,
    cambiarEstado,
    eliminarTicket,
  } = soporte;
  const hayTickets = tickets.length > 0;

  return (
    <>
      {/* filtros y buscador (sin tickets no hay nada que filtrar) */}
      {hayTickets && (
        <div className="space-y-3">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por asunto, solicitante o ID de ticket..."
            aria-label="Buscar tickets de soporte"
            className="w-full bg-[#0a0a0a] border border-white/15 px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/40"
          />

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Estado:</span>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              aria-label="Filtrar por estado"
              className={SELECT_FILTRO}
            >
              <option value="todos">Todos los Estados</option>
              {ESTADOS_TICKET.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>

            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-2">Categoría:</span>
            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
              aria-label="Filtrar por categoría"
              className={SELECT_FILTRO}
            >
              <option value="todos">Todas las Categorías</option>
              {CATEGORIAS_DISPONIBLES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {hayFiltros && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="text-[10px] uppercase font-bold text-neutral-400 hover:text-white underline ml-auto cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      )}

      {/* confirmacion inline de eliminacion */}
      {esAdmin && confirmarEliminarId && (
        <div className="border border-rose-500/50 bg-rose-950/30 p-3.5 flex items-center justify-between text-xs animate-fade-in">
          <span className="text-rose-200">
            ¿Eliminar ticket <strong>#{idVisible(confirmarEliminarId)}</strong> del registro?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => eliminarTicket(confirmarEliminarId)}
              className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] uppercase px-3 py-1 cursor-pointer"
            >
              Sí, eliminar
            </button>
            <button
              type="button"
              onClick={() => setConfirmarEliminarId(null)}
              className="border border-white/20 text-neutral-300 hover:text-white font-bold text-[10px] uppercase px-3 py-1 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* listado de tarjetas de tickets */}
      <div className="space-y-3">
        {ticketsFiltrados.length === 0 ? (
          <SinTickets hayTickets={hayTickets} esAdmin={esAdmin} />
        ) : (
          ticketsFiltrados.map((ticket) => (
            <TarjetaTicket
              key={ticket.id}
              ticket={ticket}
              detalleAbierto={ticketDetalleId === ticket.id}
              esAdmin={esAdmin}
              onAlternarDetalle={(id) => setTicketDetalleId(ticketDetalleId === id ? null : id)}
              onCambiarEstado={cambiarEstado}
              onPedirEliminar={setConfirmarEliminarId}
            />
          ))
        )}
      </div>
    </>
  );
};

export default ListaTickets;
