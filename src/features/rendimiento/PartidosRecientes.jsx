// fila de un partido reciente con minutos, resultado y calificacion
const FilaPartido = ({ partido }) => {
  const esVictoria = partido.tipo === "Victoria";
  const sinParticipacion = !partido.minutos || partido.calificacion == null;

  // contexto del partido con los datos que existan (torneo, fecha, condicion)
  const contexto =
    partido.torneo || [partido.fecha, partido.condicion].filter(Boolean).join(" • ");

  return (
    <div className="border border-white/5 bg-white/2 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-white/20 transition-colors">
      <div className="flex items-center gap-3">
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            sinParticipacion
              ? "bg-neutral-600"
              : esVictoria
              ? "bg-emerald-400"
              : "bg-amber-400"
          }`}
        ></span>
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block">
            {contexto}
          </span>
          <span className="text-xs font-bold uppercase text-white">{partido.rival}</span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs font-mono">
        <span className="text-neutral-400 text-[11px]">
          {sinParticipacion ? "Suplente" : `${partido.minutos}'`}
        </span>
        <span className="text-neutral-500 text-[11px]">{partido.resultado}</span>
        {partido.metricaClave && (
          <span className="text-neutral-400 text-[10px] hidden md:inline font-sans">
            {partido.metricaClave}
          </span>
        )}
        <span
          className={`px-2 py-0.5 text-xs font-bold border ${
            sinParticipacion
              ? "border-neutral-700 bg-neutral-900 text-neutral-500"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          }`}
        >
          {sinParticipacion ? "Sin participación" : `${partido.calificacion} / 10`}
        </span>
      </div>
    </div>
  );
};

// forma reciente del futbolista: promedio y detalle de sus ultimos partidos
const PartidosRecientes = ({ partidos, promedio }) => {
  const hayPartidos = partidos.length > 0;

  return (
    <section aria-labelledby="seccion-forma-reciente" className="lg:col-span-6 space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <h3
          id="seccion-forma-reciente"
          className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2"
        >
          <span className="w-1.5 h-1.5 bg-white inline-block"></span>
          Forma y Rendimiento Reciente
        </h3>
        <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
          Últimos 5 Partidos
        </span>
      </div>

      <div className="border border-white/10 bg-[#0a0a0a]/80 p-5 space-y-4 relative overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">
            Puntaje Promedio Reciente
          </span>
          <span
            className={`text-sm font-mono font-black ${
              hayPartidos ? "text-emerald-400" : "text-neutral-500"
            }`}
          >
            {!hayPartidos
              ? "Sin registro"
              : promedio != null
              ? `${promedio} / 10`
              : "Sin minutos en cancha"}
          </span>
        </div>

        {hayPartidos ? (
          <div className="space-y-2.5">
            {partidos.map((partido, index) => (
              <FilaPartido key={index} partido={partido} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-white/10 p-6 text-center space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Sin partidos registrados
            </p>
            <p className="text-xs text-neutral-600">
              Este futbolista aún no suma minutos en los últimos encuentros.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default PartidosRecientes;
