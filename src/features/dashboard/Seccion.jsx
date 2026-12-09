import { Esqueleto, EstadoError } from "../../components/ui/Estados";

// marco comun de cada bloque del panel: titulo, nota a la derecha y su propio estado de carga o error,
// asi una fuente caida no deja en blanco al resto de la pantalla.
const Seccion = ({ id, titulo, nota, recurso, alto = "h-48", className = "", children }) => (
  <section aria-labelledby={id} className={`space-y-4 ${className}`}>
    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
      <h2 id={id} className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
        <span className="w-1.5 h-1.5 bg-white inline-block" aria-hidden="true"></span>
        {titulo}
      </h2>
      {nota && <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 text-right">{nota}</span>}
    </div>

    {recurso?.cargando ? (
      <div role="status" aria-label={`Cargando ${titulo}`}>
        <Esqueleto className={alto} />
      </div>
    ) : recurso?.error ? (
      <EstadoError error={recurso.error} onReintentar={recurso.recargar} titulo={`No se pudo cargar: ${titulo}`} />
    ) : (
      children
    )}
  </section>
);

export const Vacio = ({ children }) => (
  <p className="border border-dashed border-white/15 bg-white/[0.02] p-6 text-xs text-neutral-400 leading-relaxed">{children}</p>
);

export default Seccion;
