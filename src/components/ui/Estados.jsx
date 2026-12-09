// estados compartidos por todas las pantallas: bloques de carga (skeleton) y aviso de error con reintento.

export const Esqueleto = ({ className = "" }) => <div aria-hidden="true" className={`esqueleto ${className}`} />;

// grilla de bloques de carga con la forma aproximada del contenido que viene
export const CargandoBloques = ({
  cantidad = 6,
  alto = "h-40",
  columnas = "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
  etiqueta = "Cargando datos",
}) => (
  <div role="status" aria-label={etiqueta} className={`grid ${columnas} gap-4`}>
    {Array.from({ length: cantidad }, (_, i) => (
      <Esqueleto key={i} className={alto} />
    ))}
    <span className="sr-only">{etiqueta}…</span>
  </div>
);

// aviso cuando la api no responde: explica que paso y deja reintentar sin recargar la pagina
export const EstadoError = ({ error, onReintentar, titulo = "No se pudieron cargar los datos" }) => (
  <div role="alert" className="border border-rose-500/30 bg-rose-500/[0.06] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="space-y-1">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-rose-300">{titulo}</p>
      <p className="text-xs text-neutral-400">
        {error?.status === 0
          ? "El servidor no responde. Si estaba inactivo puede tardar cerca de un minuto en despertar."
          : error?.message || "Ocurrió un error inesperado."}
      </p>
    </div>
    {onReintentar && (
      <button
        type="button"
        onClick={() => onReintentar()}
        className="shrink-0 border border-white/20 hover:border-white/50 bg-white/[0.03] text-white text-[10px] font-bold uppercase tracking-[0.14em] px-4 py-2.5 cursor-pointer"
      >
        Reintentar
      </button>
    )}
  </div>
);
