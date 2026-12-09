const PESTANAS = [
  { id: "proximos", etiqueta: "Próximos Partidos" },
  { id: "anteriores", etiqueta: "Historial de Resultados" },
  { id: "todos", etiqueta: "Todos" },
];

// barra de control: pestanas, busqueda y filtros por torneo y localia
const FiltrosCalendario = ({
  pestanaActiva,
  onCambiarPestana,
  contadores,
  filtros,
  onCambiarFiltro,
  onLimpiar,
  torneos,
}) => {
  const hayFiltros = filtros.torneo !== "todos" || filtros.condicion !== "todos" || filtros.busqueda;

  return (
    <section aria-label="Controles y filtros del calendario" className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        {/* pestanas */}
        <div className="flex items-center gap-2 border border-white/10 p-1 bg-[#0a0a0a]/80">
          {PESTANAS.map((pestana) => (
            <button
              key={pestana.id}
              type="button"
              onClick={() => onCambiarPestana(pestana.id)}
              className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                pestanaActiva === pestana.id ? "bg-white text-black" : "text-neutral-400 hover:text-white"
              }`}
            >
              {pestana.etiqueta} ({contadores[pestana.id]})
            </button>
          ))}
        </div>

        {/* busqueda rapida */}
        <div className="w-full md:w-72">
          <input
            type="text"
            value={filtros.busqueda}
            onChange={(e) => onCambiarFiltro("busqueda", e.target.value)}
            placeholder="Buscar por rival o estadio..."
            aria-label="Buscar partido por rival o estadio"
            className="w-full bg-[#0a0a0a] border border-white/10 px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/40"
          />
        </div>
      </div>

      {/* filtros secundarios por competicion y localia */}
      <div className="flex items-center gap-3 flex-wrap text-xs">
        <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Filtrar por:</span>

        <select
          value={filtros.torneo}
          onChange={(e) => onCambiarFiltro("torneo", e.target.value)}
          aria-label="Filtrar por torneo"
          className="bg-[#0a0a0a] border border-white/10 px-3 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-white/40"
        >
          <option value="todos">Todos los Torneos</option>
          {torneos.map((torneo) => (
            <option key={torneo} value={torneo}>
              {torneo}
            </option>
          ))}
        </select>

        <select
          value={filtros.condicion}
          onChange={(e) => onCambiarFiltro("condicion", e.target.value)}
          aria-label="Filtrar por condición de localía"
          className="bg-[#0a0a0a] border border-white/10 px-3 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-white/40"
        >
          <option value="todos">Cualquier Condición</option>
          <option value="Local">Solo de Local</option>
          <option value="Visita">Solo de Visita</option>
        </select>

        {hayFiltros && (
          <button
            type="button"
            onClick={onLimpiar}
            className="text-[10px] uppercase font-bold text-neutral-400 hover:text-white underline tracking-wider cursor-pointer"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </section>
  );
};

export default FiltrosCalendario;
