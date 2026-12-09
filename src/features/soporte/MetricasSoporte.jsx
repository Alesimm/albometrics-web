const TARJETA = "border border-white/10 bg-[#0a0a0a]/80 p-5 flex flex-col justify-between group hover:border-white/30 transition-colors";
const TITULO = "text-[10px] font-bold uppercase tracking-widest text-neutral-400";
const PIE = "text-[10px] text-neutral-500 tracking-wider mt-2 block";

// kpis de la mesa de ayuda. los contadores salen de los tickets que el rol puede ver:
// para admin es el historico completo; para el resto, solo sus propias solicitudes.
const MetricasSoporte = ({ metricas, esAdmin }) => {
  const { total, resueltos, abiertos, enRevision } = metricas;

  return (
    <section aria-labelledby="metricas-soporte" className="animate-fade-in-up stagger-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <h2 id="metricas-soporte" className="sr-only">
        {esAdmin ? "Métricas generales de la mesa de ayuda" : "Resumen de tus solicitudes de soporte"}
      </h2>

      <div className={TARJETA}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={TITULO}>{esAdmin ? "Tickets Totales" : "Mis Solicitudes"}</span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-white border border-white/10 px-1.5 py-0.5">
            {esAdmin ? "Histórico" : "Propias"}
          </span>
        </div>
        <p className="text-3xl font-black text-white font-mono leading-none">{total}</p>
        <span className={PIE}>{esAdmin ? "Solicitudes registradas" : "Tickets enviados por ti"}</span>
      </div>

      <div className={TARJETA}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={TITULO}>Casos Resueltos</span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5">
            Completados
          </span>
        </div>
        <p className="text-3xl font-black text-emerald-400 font-mono leading-none">{resueltos}</p>
        <span className={PIE}>
          {total > 0 ? Math.round((resueltos / total) * 100) : 0}% de tasa de resolución
        </span>
      </div>

      <div className={TARJETA}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={TITULO}>En Gestión Activa</span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5">
            En Proceso
          </span>
        </div>
        <p className="text-3xl font-black text-amber-400 font-mono leading-none">{abiertos + enRevision}</p>
        <span className={PIE}>
          {abiertos} Abiertos • {enRevision} En Revisión
        </span>
      </div>

      <div className={TARJETA}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={TITULO}>Mesa de Ayuda</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.9)] animate-pulse"></span>
        </div>
        <p className="text-xl font-black text-white uppercase tracking-wider leading-none mt-1">Operativa</p>
        <span className={PIE}>Tiempo respuesta: &lt; 2 hrs</span>
      </div>
    </section>
  );
};

export default MetricasSoporte;
