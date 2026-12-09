import { useEffect } from "react";
import { createPortal } from "react-dom";

const ETIQUETA = "block text-[10px] font-bold uppercase tracking-widest text-neutral-400";
const CAMPO = "w-full bg-[#050505] border border-white/10 p-2.5 text-xs text-white focus:outline-none focus:border-white/40";

// campo del formulario: etiqueta, control y su mensaje de error propio
const Campo = ({ id, etiqueta, error, children }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className={ETIQUETA}>
      {etiqueta}
    </label>
    {children}
    {error && <p className="text-red-400 text-[10px] font-semibold parpadeo-error">{error}</p>}
  </div>
);

// modal para programar un nuevo partido, montado en portal sobre todo el viewport
const NuevoPartidoModal = ({ form, errores, guardando, onCambiar, onGuardar, onCerrar }) => {
  // bloquea el scroll del fondo y cierra con la tecla escape
  useEffect(() => {
    const overflowOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = overflowOriginal;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCerrar]);

  const cambiar = (campo) => (e) => onCambiar(campo, e.target.value);

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm animate-fade-in flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div className="border border-white/10 bg-[#0a0a0a] w-full max-w-lg p-5 sm:p-8 space-y-4 shadow-2xl relative my-auto animate-modal-pop max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-sm font-black uppercase tracking-widest text-white">Programar Nuevo Encuentro</h3>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar formulario"
            className="text-neutral-400 hover:text-white text-base leading-none cursor-pointer"
          >
            ×
          </button>
        </div>

        <form onSubmit={onGuardar} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Campo id="input-partido-rival" etiqueta="Club Rival" error={errores.rival}>
              <input
                id="input-partido-rival"
                type="text"
                value={form.rival}
                onChange={cambiar("rival")}
                maxLength={60}
                placeholder="Ej: Ñublense"
                className={CAMPO}
              />
            </Campo>

            <Campo id="input-partido-sigla" etiqueta="Sigla Rival (3 letras)">
              <input
                id="input-partido-sigla"
                type="text"
                value={form.siglaRival}
                onChange={cambiar("siglaRival")}
                maxLength={4}
                placeholder="Ej: ÑUB"
                className={`${CAMPO} uppercase`}
              />
            </Campo>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Campo id="input-partido-torneo" etiqueta="Torneo / Competición">
              <select id="input-partido-torneo" value={form.torneo} onChange={cambiar("torneo")} className={CAMPO}>
                <option value="Campeonato Nacional">Campeonato Nacional</option>
                <option value="Copa Libertadores">Copa Libertadores</option>
                <option value="Copa Chile">Copa Chile</option>
                <option value="Amistoso">Amistoso</option>
              </select>
            </Campo>

            <Campo id="input-partido-condicion" etiqueta="Condición">
              <select
                id="input-partido-condicion"
                value={form.condicion}
                onChange={cambiar("condicion")}
                className={CAMPO}
              >
                <option value="Local">Local (Estadio Monumental)</option>
                <option value="Visita">Visitante</option>
              </select>
            </Campo>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Campo id="input-partido-fecha" etiqueta="Fecha (AAAA-MM-DD)" error={errores.fecha}>
              <input
                id="input-partido-fecha"
                type="text"
                value={form.fecha}
                onChange={cambiar("fecha")}
                placeholder="2026-12-05"
                className={CAMPO}
              />
            </Campo>

            <Campo id="input-partido-hora" etiqueta="Hora (HH:MM)" error={errores.hora}>
              <input
                id="input-partido-hora"
                type="text"
                value={form.hora}
                onChange={cambiar("hora")}
                placeholder="18:30"
                className={CAMPO}
              />
            </Campo>
          </div>

          <Campo id="input-partido-estadio" etiqueta="Estadio" error={errores.estadio}>
            <input
              id="input-partido-estadio"
              type="text"
              value={form.estadio}
              onChange={cambiar("estadio")}
              maxLength={100}
              className={CAMPO}
            />
          </Campo>

          <Campo id="input-partido-relevancia" etiqueta="Objetivo o Nota Táctica">
            <input
              id="input-partido-relevancia"
              type="text"
              value={form.relevancia}
              onChange={cambiar("relevancia")}
              maxLength={160}
              placeholder="Ej: Partido clave para asegurar puestos de clasificación directa"
              className={CAMPO}
            />
          </Campo>

          {/* error de la api al guardar: se muestra aqui porque el modal tapa el banner de la pagina */}
          {errores.general && (
            <p role="alert" className="border border-rose-500/40 bg-rose-500/10 text-rose-300 text-[11px] font-semibold p-2.5">
              {errores.general}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onCerrar}
              className="px-4 py-2 border border-white/10 text-neutral-300 hover:text-white text-xs font-bold uppercase cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-4 py-2 bg-white text-black font-black text-xs uppercase hover:bg-neutral-200 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              {guardando ? "Guardando…" : "Guardar Encuentro"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default NuevoPartidoModal;
