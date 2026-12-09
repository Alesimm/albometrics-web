// piezas compartidas por los paneles de la pantalla de cuenta

export const Panel = ({ id, titulo, descripcion, children }) => (
  <section aria-labelledby={id} className="border border-white/10 bg-[#0a0a0a]/80 p-5 sm:p-7 space-y-5">
    <div className="border-b border-white/10 pb-4">
      <h2 id={id} className="text-sm font-black uppercase tracking-[0.16em] text-white">{titulo}</h2>
      {descripcion && <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">{descripcion}</p>}
    </div>
    {children}
  </section>
);

export const Campo = ({ id, etiqueta, ayuda, ...props }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300">{etiqueta}</label>
    <input
      id={id}
      aria-describedby={ayuda ? `${id}-ayuda` : undefined}
      className="w-full bg-[#060606] border border-white/15 focus:border-white/50 p-3 text-sm text-white focus:outline-none"
      {...props}
    />
    {ayuda && <p id={`${id}-ayuda`} className="text-[10px] text-neutral-500">{ayuda}</p>}
  </div>
);

// mensaje inline de exito o error (reemplaza a las ventanas nativas del navegador)
export const Aviso = ({ aviso }) =>
  aviso ? (
    <p
      role={aviso.error ? "alert" : "status"}
      className={`text-xs font-semibold border p-3 ${
        aviso.error ? "text-red-300 border-red-500/40 bg-red-500/5" : "text-emerald-300 border-emerald-500/30 bg-emerald-500/5"
      }`}
    >
      {aviso.texto}
    </p>
  ) : null;
