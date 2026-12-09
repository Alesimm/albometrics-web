import { useState } from "react";
import { ESTADO_BAJA, ESTADO_REINTEGRO, ESTADO_ALTA } from "./constantes";

// insignias visuales de gravedad
const estiloGravedad = (gravedad) => {
  switch (gravedad) {
    case "Leve":
      return "border-emerald-500/40 text-emerald-400 bg-emerald-500/10";
    case "Moderada":
      return "border-amber-500/40 text-amber-400 bg-amber-500/10";
    case "Grave":
      return "border-red-500/40 text-red-400 bg-red-500/10";
    default:
      return "border-neutral-500/40 text-neutral-400 bg-neutral-500/10";
  }
};

// insignias visuales de estado clinico
const estiloEstado = (estado) => {
  switch (estado) {
    case ESTADO_BAJA:
      return "text-red-400 border-red-500/40 bg-red-500/10";
    case ESTADO_REINTEGRO:
      return "text-amber-400 border-amber-500/40 bg-amber-500/10";
    case ESTADO_ALTA:
      return "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
    default:
      return "text-neutral-400 border-neutral-500/40 bg-neutral-500/10";
  }
};

// color y avance de la barra segun el estado clinico
const estiloBarra = (estado) => {
  if (estado === ESTADO_ALTA) return "bg-emerald-500 w-full";
  if (estado === ESTADO_REINTEGRO) return "bg-amber-400 w-3/4";
  return "bg-red-500 w-1/3";
};

// "7 días restantes (21 est.)", sin mostrar valores vacios cuando el dato real no los trae
const textoDias = (ficha) => {
  if (ficha.estado === ESTADO_ALTA) return "0 días restantes";
  const restantes = `${ficha.diasRestantes ?? 0} días restantes`;
  return ficha.diasRecuperacion != null ? `${restantes} (${ficha.diasRecuperacion} est.)` : restantes;
};

const CLASE_INSIGNIA = "text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border";

// tarjeta de una ficha clinica con sus acciones segun el rol y la confirmacion inline de archivo
const FichaMedica = ({ ficha, puedeGestionar, puedeEliminar, ocupada = false, onDarAlta, onEditar, onEliminar }) => {
  const [confirmando, setConfirmando] = useState(false);
  const nombre = ficha.jugadorNombre || "Futbolista";

  return (
    <article className="border border-white/10 bg-[#0a0a0a]/80 backdrop-blur-sm p-6 hover:border-white/30 transition-all duration-300 flex flex-col justify-between group space-y-4">
      <div>
        {/* cabecera con datos del futbolista y badges */}
        <div className="flex items-start justify-between gap-3 border-b border-white/5 pb-3">
          <div className="flex items-center gap-3">
            <span className="font-mono font-black text-xl text-white border border-white/10 bg-white/5 w-10 h-10 flex items-center justify-center shrink-0">
              #{ficha.dorsal ?? "–"}
            </span>
            <div>
              <h3 className="text-base font-black uppercase tracking-wider text-white leading-tight">{nombre}</h3>
              {ficha.posicion && (
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                  {ficha.posicion}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {ficha.gravedad && (
              <span className={`${CLASE_INSIGNIA} ${estiloGravedad(ficha.gravedad)}`}>{ficha.gravedad}</span>
            )}
            {ficha.estado && <span className={`${CLASE_INSIGNIA} ${estiloEstado(ficha.estado)}`}>{ficha.estado}</span>}
          </div>
        </div>

        {/* detalle diagnostico */}
        <div className="pt-3 space-y-2">
          <div className="flex items-center gap-2">
            {ficha.tipoLesion && (
              <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border border-white/10 px-1.5 py-0.5 bg-white/2">
                {ficha.tipoLesion}
              </span>
            )}
            {ficha.fechaIngreso && (
              <span className="text-xs text-neutral-500 font-mono">Ingreso: {ficha.fechaIngreso}</span>
            )}
          </div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wide leading-snug">
            {ficha.diagnostico || "Sin diagnóstico registrado"}
          </h4>
          {ficha.observaciones && (
            <p className="text-xs text-neutral-400 leading-relaxed font-sans">{ficha.observaciones}</p>
          )}
        </div>

        {/* barra de progreso / dias de recuperacion */}
        <div className="pt-3 border-t border-white/5 mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-widest">
            <span className="text-neutral-500">
              Fase: <strong className="text-neutral-300">{ficha.fase || "Sin definir"}</strong>
            </span>
            <span className="font-mono text-white">{textoDias(ficha)}</span>
          </div>

          <div className="w-full bg-white/5 h-1.5 overflow-hidden">
            <div className={`h-full transition-all duration-500 ${estiloBarra(ficha.estado)}`}></div>
          </div>
        </div>
      </div>

      {/* zona de acciones y confirmacion inline */}
      <div className="pt-3 border-t border-white/5">
        {confirmando ? (
          <div className="bg-red-500/10 border border-red-500/30 p-2.5 space-y-2 animate-fade-in">
            <p className="text-[10px] uppercase font-bold tracking-wider text-red-400">
              ¿Confirmar archivo de ficha médica de {nombre}?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={ocupada}
                onClick={() => onEliminar(ficha.id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold uppercase tracking-wider py-1.5 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              >
                Sí, Archivar
              </button>
              <button
                type="button"
                onClick={() => setConfirmando(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-neutral-300 text-[10px] font-bold uppercase tracking-wider py-1.5 border border-white/10 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            <span className="text-[10px] text-neutral-600 uppercase font-mono truncate">{ficha.medicoTratante}</span>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              {puedeGestionar && ficha.estado !== ESTADO_ALTA && (
                <button
                  type="button"
                  disabled={ocupada}
                  onClick={() => onDarAlta(ficha.id)}
                  className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 hover:text-black hover:bg-emerald-400 px-2.5 py-1 border border-emerald-500/40 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  Dar Alta Médica
                </button>
              )}
              {puedeGestionar && (
                <button
                  type="button"
                  onClick={() => onEditar(ficha)}
                  className="text-[10px] uppercase font-bold tracking-wider text-neutral-300 hover:text-white px-2.5 py-1 border border-white/10 hover:border-white/30 bg-white/2 transition-colors cursor-pointer"
                >
                  Editar
                </button>
              )}
              {puedeEliminar && (
                <button
                  type="button"
                  onClick={() => setConfirmando(true)}
                  className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 hover:text-red-400 px-2.5 py-1 border border-white/10 hover:border-red-500/40 bg-white/2 transition-colors cursor-pointer"
                >
                  Archivar
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default FichaMedica;
