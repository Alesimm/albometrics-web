import { useState } from "react";
import FormularioDirectriz from "./FormularioDirectriz";

// tarjeta de una directriz con sus acciones (editar y eliminar con confirmacion inline)
const TarjetaDirectriz = ({ directriz, puedeEditar, confirmando, onEditar, onPedirEliminar, onConfirmar, onCancelar }) => (
  <div className="border border-white/10 bg-white/2 p-4 space-y-2 hover:border-white/20 transition-colors">
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <div className="flex items-center gap-2">
        {directriz.area && (
          <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 bg-white/10 text-white border border-white/15">
            {directriz.area}
          </span>
        )}
        <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-white/10 text-neutral-300">
          Prioridad: {directriz.prioridad || "Alta"}
        </span>
        {directriz.calificacion ? (
          <span className="text-[10px] font-mono font-bold text-white">
            Nota: {directriz.calificacion}/10
          </span>
        ) : null}
      </div>

      {puedeEditar && (
        <div className="flex items-center gap-2">
          {confirmando ? (
            <div className="flex items-center gap-1.5 text-[10px] animate-fade-in">
              <span className="text-red-400 font-bold">¿Eliminar directriz?</span>
              <button
                type="button"
                onClick={onConfirmar}
                className="px-2 py-0.5 bg-red-600 hover:bg-red-500 text-white font-bold uppercase cursor-pointer"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={onCancelar}
                className="px-2 py-0.5 border border-white/20 text-neutral-300 hover:text-white cursor-pointer"
              >
                No
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={onEditar}
                className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 hover:text-white cursor-pointer px-1.5 py-0.5 hover:bg-white/5"
              >
                Editar
              </button>
              <span className="text-neutral-700 text-xs">•</span>
              <button
                type="button"
                onClick={onPedirEliminar}
                className="text-[10px] uppercase font-bold tracking-wider text-red-400/80 hover:text-red-300 cursor-pointer px-1.5 py-0.5 hover:bg-red-500/10"
              >
                Eliminar
              </button>
            </>
          )}
        </div>
      )}
    </div>

    <p className="text-xs text-neutral-300 font-sans leading-relaxed flex items-start gap-2">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
      <span>{directriz.indicacion || directriz.comentario}</span>
    </p>

    <div className="flex items-center justify-between text-[9px] text-neutral-500 uppercase tracking-widest pt-1 border-t border-white/5">
      <span>Cuerpo Técnico // Colo-Colo</span>
      <span>{directriz.fecha || "Temporada Oficial"}</span>
    </div>
  </div>
);

// seccion de directrices y recomendaciones tacticas del futbolista seleccionado.
// formulario: null = cerrado, "nueva" = crear, o la directriz que se esta editando.
const DirectricesJugador = ({
  jugador,
  directrices,
  puedeEditar,
  mensaje,
  onCerrarMensaje,
  onGuardar,
  onEliminar,
}) => {
  const [formulario, setFormulario] = useState(null);
  const [dirAEliminarId, setDirAEliminarId] = useState(null);

  const directrizEnEdicion = formulario && formulario !== "nueva" ? formulario : null;
  const formularioVisible = puedeEditar && formulario !== null;

  const handleGuardar = async (datos) => {
    const guardado = await onGuardar(datos, directrizEnEdicion?.id || null);
    if (guardado) setFormulario(null);
    return guardado;
  };

  const handleConfirmarEliminar = async (id) => {
    // si se estaba editando la misma directriz, el formulario ya no tiene sentido
    if (directrizEnEdicion?.id === id) setFormulario(null);
    await onEliminar(id);
    setDirAEliminarId(null);
  };

  return (
    <section
      aria-labelledby="seccion-directrices"
      className="border border-white/10 bg-[#0a0a0a]/80 p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-3">
        <div>
          <h3
            id="seccion-directrices"
            className="text-sm font-black uppercase tracking-[0.2em] text-white flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 bg-white inline-block"></span>
            Directrices y Recomendaciones Tácticas del Cuerpo Técnico
          </h3>
          <p className="text-neutral-400 text-xs mt-1">
            Plan individualizado de optimización para {jugador.nombre}
          </p>
        </div>

        {puedeEditar && !formularioVisible && (
          <button
            type="button"
            onClick={() => setFormulario("nueva")}
            className="bg-white text-black hover:bg-neutral-200 text-xs uppercase font-extrabold tracking-wider px-4 py-2 transition-colors cursor-pointer self-start sm:self-auto"
          >
            + Nueva Directriz Táctica
          </button>
        )}
      </div>

      {mensaje.texto && (
        <div
          role={mensaje.esError ? "alert" : "status"}
          className={`border p-3 text-xs font-bold uppercase tracking-wider flex items-center justify-between animate-fade-in ${
            mensaje.esError
              ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          <span>{mensaje.texto}</span>
          <button
            type="button"
            onClick={onCerrarMensaje}
            aria-label="Cerrar mensaje"
            className="text-neutral-400 hover:text-white cursor-pointer ml-3"
          >
            ✕
          </button>
        </div>
      )}

      {formularioVisible && (
        <FormularioDirectriz
          key={directrizEnEdicion?.id || "nueva"}
          directriz={directrizEnEdicion}
          onGuardar={handleGuardar}
          onCancelar={() => setFormulario(null)}
        />
      )}

      <div className="space-y-3">
        {directrices.length === 0 ? (
          <div className="border border-dashed border-white/10 p-6 text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Aún no hay directrices para este jugador
            </p>
            <p className="text-xs text-neutral-600">
              {puedeEditar
                ? "Registra la primera indicación del cuerpo técnico para su plan individual."
                : "El cuerpo técnico todavía no registra indicaciones para su plan individual."}
            </p>
            {puedeEditar && !formularioVisible && (
              <button
                type="button"
                onClick={() => setFormulario("nueva")}
                className="text-[10px] uppercase font-bold tracking-widest text-white border border-white/20 px-3 py-1.5 hover:bg-white hover:text-black transition-colors cursor-pointer mt-2"
              >
                Crear la primera directriz
              </button>
            )}
          </div>
        ) : (
          directrices.map((dir) => (
            <TarjetaDirectriz
              key={dir.id}
              directriz={dir}
              puedeEditar={puedeEditar}
              confirmando={dirAEliminarId === dir.id}
              onEditar={() => setFormulario(dir)}
              onPedirEliminar={() => setDirAEliminarId(dir.id)}
              onConfirmar={() => handleConfirmarEliminar(dir.id)}
              onCancelar={() => setDirAEliminarId(null)}
            />
          ))
        )}
      </div>
    </section>
  );
};

export default DirectricesJugador;
