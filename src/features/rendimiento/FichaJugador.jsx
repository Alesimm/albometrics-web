// indicador de temporada de la ficha (muestra un guion cuando no hay dato)
const Kpi = ({ titulo, valor, pie, color = "text-white" }) => (
  <div className="border border-white/10 bg-white/2 p-2.5 min-w-20">
    <span className="text-[8px] font-bold uppercase tracking-widest text-neutral-500 block">
      {titulo}
    </span>
    <span className={`text-lg font-black font-mono ${color}`}>{valor || "—"}</span>
    <span className="text-[8px] text-neutral-500 block">{pie}</span>
  </div>
);

// ficha de identidad del futbolista seleccionado con sus indicadores de temporada
const FichaJugador = ({ jugador, rendimiento }) => {
  // datos basicos que existan (el backend puede no traer alguno)
  const resumen = [
    jugador.posicion,
    jugador.dorsal != null ? `#${jugador.dorsal}` : null,
    jugador.edad ? `${jugador.edad} años` : null,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <section
      aria-labelledby="perfil-jugador"
      className="border border-white/10 bg-[#0a0a0a]/80 p-5 sm:p-6 relative overflow-hidden shadow-2xl"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 sm:w-24 sm:h-24 border border-white/20 bg-gradient-to-br from-neutral-800 to-neutral-950 flex flex-col items-center justify-center shrink-0 shadow-inner">
            <svg
              className="w-9 h-9 text-neutral-300"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2a4 4 0 100 8 4 4 0 000-8zm0 10c-4.42 0-8 2.24-8 5v2a1 1 0 001 1h14a1 1 0 001-1v-2c0-2.76-3.58-5-8-5z" />
            </svg>
            <span className="mt-1.5 text-[11px] font-mono font-black text-white px-2 py-0.5 bg-black/80 border border-white/20">
              #{jugador.dorsal}
            </span>
          </div>

          <div className="space-y-1">
            <h2
              id="perfil-jugador"
              className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white"
            >
              {jugador.nombre}
            </h2>
            <p className="text-xs text-neutral-400 font-medium tracking-wide">{resumen}</p>
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              {jugador.posicion && (
                <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-white/15 text-neutral-300 bg-white/[0.03]">
                  {jugador.posicion}
                </span>
              )}
              {jugador.estado && (
                <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
                  {jugador.estado}
                </span>
              )}
              {jugador.rol && (
                <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-white/10 text-neutral-300">
                  {jugador.rol}
                </span>
              )}
              <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-white/10 text-neutral-400">
                Pie: {jugador.pie || "Derecho"}
              </span>
            </div>
          </div>
        </div>

        {/* kpis de temporada */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-center">
          <Kpi titulo="Promedio" valor={rendimiento?.promedioTemporada} pie="/ 10" color="text-emerald-400" />
          <Kpi titulo="Distancia" valor={rendimiento?.kmPorPartido} pie="p/juego" />
          <Kpi titulo="Efectividad" valor={rendimiento?.pasesCompletados} pie="pases" />
          <Kpi
            titulo="Minutos"
            valor={`${rendimiento?.minutosJugados || 0}'`}
            pie="totales"
            color="text-neutral-300"
          />
        </div>
      </div>
    </section>
  );
};

export default FichaJugador;
