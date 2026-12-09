import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { TIPOS_LESION, GRAVEDADES, FASES, estadoSegunFase } from "./constantes";

// limites de texto iguales a los que valida el backend
const MAX_DIAGNOSTICO = 500;
const MAX_PROFESIONAL = 80;
const MAX_OBSERVACIONES = 1000;

// desde esta cantidad de jugadores se ofrece un filtro sobre el selector (plantel sincronizado: 40 o mas)
const MINIMO_PARA_FILTRO = 10;

const CLASE_ETIQUETA = "block text-neutral-400 text-[10px] font-bold uppercase tracking-widest";
const CLASE_SELECT =
  "w-full bg-[#0a0a0a] border border-white/10 p-3 text-white text-xs antialiased focus:outline-none focus:border-white/30 cursor-pointer";

// estilo del input segun su estado de validacion
const claseInput = (error) =>
  `w-full bg-[#0a0a0a]/90 border p-3 text-white text-xs antialiased focus:outline-none transition-all duration-300 ${
    error
      ? "border-red-500/80 focus:border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.15)]"
      : "border-white/10 focus:border-white/30"
  }`;

// fecha de hoy en formato AAAA-MM-DD segun el reloj local (toISOString adelanta el dia por la noche)
const hoyLocal = () => {
  const hoy = new Date();
  const dosDigitos = (n) => String(n).padStart(2, "0");
  return `${hoy.getFullYear()}-${dosDigitos(hoy.getMonth() + 1)}-${dosDigitos(hoy.getDate())}`;
};

// texto sin tildes y en minusculas para comparar nombres ("cortes" encuentra a "Cortés")
const normalizar = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

// "#4 Alan Saldivia (Defensa)", tolerando datos incompletos
const etiquetaJugador = (j) =>
  [j.dorsal != null ? `#${j.dorsal}` : "", j.nombre || "Jugador sin nombre", j.posicion ? `(${j.posicion})` : ""]
    .filter(Boolean)
    .join(" ");

const filtrarJugadores = (lista, texto) => {
  const buscado = normalizar(texto).replace("#", "").trim();
  if (!buscado) return lista;
  return lista.filter((j) => String(j.dorsal ?? "").startsWith(buscado) || normalizar(j.nombre).includes(buscado));
};

// si la ficha trae un valor que no esta en la lista (dato real distinto al de ejemplo) se agrega como opcion
const conValorActual = (lista, valor) => (!valor || lista.includes(valor) ? lista : [valor, ...lista]);

// campo del formulario: etiqueta, control y mensaje de error
const Campo = ({ id, etiqueta, error, children }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className={CLASE_ETIQUETA}>
      {etiqueta}
    </label>
    {children}
    {error && (
      <p className="text-red-500 text-[11px] font-semibold flex items-center gap-1.5 parpadeo-error antialiased">
        <span className="inline-block w-1.5 h-1.5 bg-red-500 rounded-full shadow-[0_0_5px_rgba(239,68,68,0.8)]"></span>
        {error}
      </p>
    )}
  </div>
);

const Selector = ({ id, valor, opciones, onChange }) => (
  <select id={id} value={valor} onChange={(e) => onChange(e.target.value)} className={CLASE_SELECT}>
    {opciones.map((opcion) => (
      <option key={opcion} value={opcion} className="bg-black text-white">
        {opcion}
      </option>
    ))}
  </select>
);

const RegistroMedicoForm = ({ registro, plantel = [], onGuardar, onCancelar, guardando = false, error = "" }) => {
  // jugadores ordenados por dorsal para ubicarlos rapido en el selector
  const jugadoresOrdenados = useMemo(
    () =>
      [...plantel].sort(
        (a, b) => (a.dorsal ?? 999) - (b.dorsal ?? 999) || String(a.nombre ?? "").localeCompare(String(b.nombre ?? ""))
      ),
    [plantel]
  );

  // al crear se proponen textos de ejemplo; al editar se respeta lo que trae la ficha
  const [formData, setFormData] = useState(() => ({
    jugadorId: registro?.jugadorId || jugadoresOrdenados[0]?.id || "",
    tipoLesion: registro?.tipoLesion || "Muscular",
    gravedad: registro?.gravedad || "Moderada",
    diagnostico: registro?.diagnostico || "",
    diasRecuperacion: registro?.diasRecuperacion != null ? String(registro.diasRecuperacion) : "14",
    fase: registro?.fase || "Rehabilitación Kinésica",
    medicoTratante: registro ? registro.medicoTratante || "" : "Dr. Roberto Yáñez (Kinesiología CSD)",
    observaciones: registro
      ? registro.observaciones || ""
      : "Control kinésico regular y crioterapia en gimnasio Monumental.",
  }));

  const [errors, setErrors] = useState({});
  const [filtroJugador, setFiltroJugador] = useState("");

  // bloqueo de scroll y escucha de tecla escape
  useEffect(() => {
    const overflowOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCancelar();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = overflowOriginal;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCancelar]);

  const handleChange = (campo, valor) => {
    setFormData((prev) => ({ ...prev, [campo]: valor }));
    if (errors[campo]) setErrors((prev) => ({ ...prev, [campo]: "" }));
  };

  // la ficha puede pertenecer a un jugador que ya no esta en el plantel: se muestra igual en el selector
  const jugadorFueraDelPlantel = Boolean(registro) && !plantel.some((j) => j.id === registro.jugadorId);

  const mostrarFiltro = jugadoresOrdenados.length > MINIMO_PARA_FILTRO;
  const coincidencias = filtrarJugadores(jugadoresOrdenados, filtroJugador);
  const sinCoincidencias = coincidencias.length === 0 && jugadoresOrdenados.length > 0;
  const opcionesJugador = sinCoincidencias ? jugadoresOrdenados : coincidencias;

  // al filtrar, si el jugador elegido queda fuera de la lista se selecciona la primera coincidencia
  const handleFiltroJugador = (texto) => {
    setFiltroJugador(texto);
    const lista = filtrarJugadores(jugadoresOrdenados, texto);
    if (lista.length > 0 && !lista.some((j) => j.id === formData.jugadorId)) {
      handleChange("jugadorId", lista[0].id);
    }
  };

  const tipos = conValorActual(TIPOS_LESION, registro?.tipoLesion);
  const gravedades = conValorActual(GRAVEDADES, registro?.gravedad);
  const fases = conValorActual(FASES, registro?.fase);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (guardando) return;

    const nuevosErrores = {};
    const jugadorEnPlantel = plantel.some((j) => j.id === formData.jugadorId);

    // 1. jugador: debe existir en el plantel (salvo la ficha que ya pertenecia a un jugador retirado)
    if (!jugadorEnPlantel && !(jugadorFueraDelPlantel && formData.jugadorId === registro.jugadorId)) {
      nuevosErrores.jugadorId = "Debes seleccionar un futbolista del plantel.";
    }

    // 2. diagnostico (4 a 500 caracteres)
    const diagLimpio = formData.diagnostico.trim();
    if (!diagLimpio) {
      nuevosErrores.diagnostico = "El diagnóstico médico es obligatorio.";
    } else if (diagLimpio.length < 4) {
      nuevosErrores.diagnostico = "El diagnóstico debe contener al menos 4 caracteres.";
    } else if (diagLimpio.length > MAX_DIAGNOSTICO) {
      nuevosErrores.diagnostico = `El diagnóstico no puede superar ${MAX_DIAGNOSTICO} caracteres.`;
    }

    // 3. dias estimados (entero de 1 a 365)
    const diasTexto = String(formData.diasRecuperacion).trim();
    const diasNum = Number(diasTexto);
    if (!diasTexto || !Number.isInteger(diasNum)) {
      nuevosErrores.diasRecuperacion = "Los días de recuperación deben ser un número entero.";
    } else if (diasNum < 1 || diasNum > 365) {
      nuevosErrores.diasRecuperacion = "El tiempo de recuperación debe estar entre 1 y 365 días.";
    }

    // 4. tipo de lesion
    if (!tipos.includes(formData.tipoLesion)) {
      nuevosErrores.tipoLesion = "Selecciona una categoría de lesión válida.";
    }

    // 5. profesional responsable (3 a 80 caracteres)
    const profesional = formData.medicoTratante.trim();
    if (profesional.length < 3) {
      nuevosErrores.medicoTratante = "El nombre del profesional responsable es obligatorio.";
    } else if (profesional.length > MAX_PROFESIONAL) {
      nuevosErrores.medicoTratante = `El nombre no puede superar ${MAX_PROFESIONAL} caracteres.`;
    }

    // 6. observaciones (opcionales, con tope)
    const observaciones = formData.observaciones.trim();
    if (observaciones.length > MAX_OBSERVACIONES) {
      nuevosErrores.observaciones = `Las observaciones no pueden superar ${MAX_OBSERVACIONES} caracteres.`;
    }

    setErrors(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    // solo viajan los campos de la ficha: nombre, dorsal y posicion los pone el servidor desde el plantel.
    // si el jugador ya no esta en el plantel no se envia jugadorId y la ficha conserva el que tenia.
    onGuardar({
      ...(registro?.id ? { id: registro.id } : {}),
      ...(jugadorEnPlantel ? { jugadorId: formData.jugadorId } : {}),
      tipoLesion: formData.tipoLesion,
      diagnostico: diagLimpio,
      gravedad: formData.gravedad,
      fechaIngreso: registro?.fechaIngreso || hoyLocal(),
      diasRecuperacion: diasNum,
      diasRestantes: formData.fase === "Alta Médica" ? 0 : registro?.diasRestantes ?? diasNum,
      fase: formData.fase,
      estado: estadoSegunFase(formData.fase),
      medicoTratante: profesional,
      observaciones,
    });
  };

  const modalJSX = (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancelar();
      }}
    >
      <div className="border border-white/10 bg-[#0a0a0a] w-full max-w-lg p-5 sm:p-8 space-y-5 sm:space-y-6 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto">
        {/* encabezado del modal */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="text-[9px] uppercase font-bold tracking-[0.25em] text-neutral-500">
              AlboMetrics // Área Médica y Kinesiología
            </span>
            <h2 className="text-xl font-black uppercase tracking-wider text-white">
              {registro ? "Editar Ficha Clínica" : "Nuevo Registro de Lesión"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancelar}
            className="text-neutral-500 hover:text-white text-xs uppercase font-bold tracking-widest px-2 py-1 border border-white/5 hover:border-white/20 transition-colors cursor-pointer"
          >
            Cerrar [ESC]
          </button>
        </div>

        {/* formulario controlado con validacion propia */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Campo id="medico-jugador" etiqueta="Futbolista Afectado" error={errors.jugadorId}>
            {mostrarFiltro && (
              <input
                type="text"
                value={filtroJugador}
                onChange={(e) => handleFiltroJugador(e.target.value)}
                placeholder="Filtrar por nombre o dorsal..."
                aria-label="Filtrar futbolistas por nombre o dorsal"
                className={claseInput(false)}
              />
            )}
            <select
              id="medico-jugador"
              value={formData.jugadorId}
              onChange={(e) => handleChange("jugadorId", e.target.value)}
              className={CLASE_SELECT}
            >
              {jugadorFueraDelPlantel && (
                <option value={registro.jugadorId} className="bg-black text-white">
                  {etiquetaJugador({ ...registro, nombre: registro.jugadorNombre })} — fuera del plantel
                </option>
              )}
              {jugadoresOrdenados.length === 0 && !jugadorFueraDelPlantel && (
                <option value="" className="bg-black text-white">
                  Sin jugadores en el plantel
                </option>
              )}
              {opcionesJugador.map((j) => (
                <option key={j.id} value={j.id} className="bg-black text-white">
                  {etiquetaJugador(j)}
                </option>
              ))}
            </select>
            {mostrarFiltro && (
              <p className="text-[10px] text-neutral-500" aria-live="polite">
                {sinCoincidencias
                  ? "Sin coincidencias: se muestra el plantel completo."
                  : `${coincidencias.length} de ${jugadoresOrdenados.length} jugadores, ordenados por dorsal.`}
              </p>
            )}
          </Campo>

          <div className="grid grid-cols-2 gap-4">
            <Campo id="medico-tipo" etiqueta="Tipo de Lesión" error={errors.tipoLesion}>
              <Selector id="medico-tipo" valor={formData.tipoLesion} opciones={tipos} onChange={(v) => handleChange("tipoLesion", v)} />
            </Campo>
            <Campo id="medico-gravedad" etiqueta="Gravedad Médica">
              <Selector id="medico-gravedad" valor={formData.gravedad} opciones={gravedades} onChange={(v) => handleChange("gravedad", v)} />
            </Campo>
          </div>

          <Campo id="medico-diagnostico" etiqueta="Diagnóstico Clínico" error={errors.diagnostico}>
            <input
              id="medico-diagnostico"
              type="text"
              value={formData.diagnostico}
              onChange={(e) => handleChange("diagnostico", e.target.value)}
              placeholder="Ej. Desgarro miofascial en isquiotibial derecho"
              className={claseInput(errors.diagnostico)}
            />
          </Campo>

          <div className="grid grid-cols-2 gap-4">
            <Campo id="medico-dias" etiqueta="Días Estimados" error={errors.diasRecuperacion}>
              <input
                id="medico-dias"
                type="text"
                inputMode="numeric"
                value={formData.diasRecuperacion}
                onChange={(e) => handleChange("diasRecuperacion", e.target.value)}
                placeholder="Ej. 14"
                className={claseInput(errors.diasRecuperacion)}
              />
            </Campo>
            <Campo id="medico-fase" etiqueta="Fase de Tratamiento">
              <Selector id="medico-fase" valor={formData.fase} opciones={fases} onChange={(v) => handleChange("fase", v)} />
            </Campo>
          </div>

          <Campo id="medico-responsable" etiqueta="Profesional Responsable" error={errors.medicoTratante}>
            <input
              id="medico-responsable"
              type="text"
              value={formData.medicoTratante}
              onChange={(e) => handleChange("medicoTratante", e.target.value)}
              placeholder="Ej. Dr. Roberto Yáñez"
              className={claseInput(errors.medicoTratante)}
            />
          </Campo>

          <Campo id="medico-observaciones" etiqueta="Observaciones Clínicas / Evolución" error={errors.observaciones}>
            <input
              id="medico-observaciones"
              type="text"
              value={formData.observaciones}
              onChange={(e) => handleChange("observaciones", e.target.value)}
              placeholder="Detalle de evolución, ecografías o cargas físicas..."
              className={claseInput(errors.observaciones)}
            />
          </Campo>

          {/* error devuelto por el servidor al guardar: se muestra aqui porque el modal tapa la vista */}
          {error && (
            <p role="alert" className="border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs font-semibold p-3">
              {error}
            </p>
          )}

          {/* botones de accion */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancelar}
              className="px-4 py-2.5 text-xs uppercase font-bold tracking-widest text-neutral-400 hover:text-white border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-5 py-2.5 text-xs uppercase tracking-widest bg-white text-black hover:bg-neutral-200 transition-colors cursor-pointer font-black disabled:opacity-60 disabled:cursor-wait"
            >
              {guardando ? "Guardando..." : registro ? "Guardar Cambios" : "Registrar Lesión"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalJSX, document.body) : modalJSX;
};

export default RegistroMedicoForm;
