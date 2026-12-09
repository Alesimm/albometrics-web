import { useState } from "react";
import { nombreEsquema } from "./tactica";

// selector de esquemas tacticos: tarjetas, acciones del esquema activo y confirmacion inline de borrado
const SelectorEsquemas = ({ esquemas, esquemaActual, puedeEditar, puedeEliminar, onCambiar, onEditar, onEliminar }) => {
  // id del esquema cuya eliminacion se esta confirmando
  const [confirmarEliminarId, setConfirmarEliminarId] = useState(null);

  const confirmarEliminar = async () => {
    await onEliminar(esquemaActual.id);
    setConfirmarEliminarId(null);
  };

  return (
    <section aria-labelledby="titulo-esquemas" className="animate-fade-in-up stagger-2 space-y-3">
      <div className="flex items-center justify-between border-b border-white/10 pb-2 flex-wrap gap-2">
        <h2 id="titulo-esquemas" className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-white inline-block"></span>
          Esquemas Tácticos Disponibles
        </h2>

        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Activo: <strong className="text-white">{nombreEsquema(esquemaActual)}</strong>
          </span>
          {puedeEditar && (
            <button
              type="button"
              onClick={onEditar}
              className="text-[10px] uppercase font-bold text-neutral-400 hover:text-white underline tracking-wider cursor-pointer"
            >
              Editar Nombre
            </button>
          )}
          {/* solo ADMIN borra, y nunca los esquemas oficiales */}
          {puedeEliminar && !esquemaActual.esOficial && (
            <button
              type="button"
              onClick={() => setConfirmarEliminarId(esquemaActual.id)}
              className="text-[10px] uppercase font-bold text-rose-400 hover:text-rose-300 underline tracking-wider cursor-pointer"
            >
              Eliminar
            </button>
          )}
        </div>
      </div>

      {/* confirmacion inline de eliminacion */}
      {confirmarEliminarId === esquemaActual.id && (
        <div className="border border-rose-500/50 bg-rose-950/30 p-3 flex items-center justify-between gap-3 flex-wrap text-xs animate-fade-in">
          <span className="text-rose-200">
            ¿Eliminar el esquema <strong>{nombreEsquema(esquemaActual)}</strong> de forma permanente?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={confirmarEliminar}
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

      {/* tarjetas de esquemas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        {esquemas.map((formacion) => {
          const estaActiva = formacion.id === esquemaActual.id;
          // primera palabra como titulo (ej. "4-3-3") y el resto como bajada
          const [titulo, ...resto] = nombreEsquema(formacion).split(" ");
          return (
            <button
              key={formacion.id}
              type="button"
              aria-pressed={estaActiva}
              onClick={() => onCambiar(formacion.id)}
              className={`p-3.5 border text-left transition-all cursor-pointer relative overflow-hidden ${
                estaActiva
                  ? "border-white bg-white/[0.06] text-white"
                  : "border-white/10 bg-[#0a0a0a]/80 text-neutral-400 hover:border-white/30 hover:text-white"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs sm:text-sm font-extrabold tracking-tight uppercase truncate">{titulo}</span>
                {estaActiva ? (
                  <span className="w-2 h-2 rounded-full bg-white"></span>
                ) : (
                  !formacion.esOficial && <span className="text-[9px] uppercase font-bold text-neutral-400">Custom</span>
                )}
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 truncate">
                {resto.join(" ") || (formacion.esOficial ? "Oficial" : "Personalizado")}
              </p>
            </button>
          );
        })}
      </div>

      {esquemaActual.descripcion && (
        <p className="text-[11px] text-neutral-400 font-medium italic border-l-2 border-neutral-700 pl-3 py-1">
          {esquemaActual.descripcion}
        </p>
      )}
    </section>
  );
};

export default SelectorEsquemas;
