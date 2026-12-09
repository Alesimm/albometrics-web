import { useState } from "react";
import { obtenerUsuario } from "../../data/authData";
import {
  DEPARTAMENTOS_DISPONIBLES,
  CATEGORIAS_DISPONIBLES,
  PRIORIDADES_DISPONIBLES,
  formularioInicial,
  validarTicket,
  prepararEnvio,
  idVisible,
} from "./ticketsConfig";

const ETIQUETA = "block text-[10px] font-bold uppercase tracking-widest text-neutral-400";
const SELECT = "w-full bg-[#050505] border border-white/10 p-2.5 text-xs text-white focus:outline-none focus:border-white/40";

// borde rojo cuando el campo tiene un error de validacion
const claseCampo = (conError) =>
  `w-full bg-[#050505] border p-2.5 text-xs text-white focus:outline-none transition-colors ${
    conError ? "border-rose-500/80 focus:border-rose-500" : "border-white/10 focus:border-white/40"
  }`;

const MensajeError = ({ texto }) =>
  texto ? <p className="text-rose-400 text-[10px] font-semibold parpadeo-error">{texto}</p> : null;

// lista desplegable del formulario (departamento, categoria, prioridad)
const SelectorOpciones = ({ id, etiqueta, valor, opciones, onCambio }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className={ETIQUETA}>
      {etiqueta}
    </label>
    <select id={id} value={valor} onChange={(e) => onCambio(e.target.value)} className={SELECT}>
      {opciones.map((opcion) => (
        <option key={opcion} value={opcion}>
          {opcion}
        </option>
      ))}
    </select>
  </div>
);

// formulario controlado para registrar un ticket. onCrear recibe los datos listos para la api
// y devuelve una promesa: si falla, el mensaje del servidor se muestra junto al boton de envio.
const FormularioTicket = ({ onCrear, ticketGenerado, onCerrarGenerado }) => {
  // el nombre y el correo parten con los de la cuenta que tiene la sesion abierta
  const [formData, setFormData] = useState(() => formularioInicial(obtenerUsuario()));
  const [errores, setErrores] = useState({});
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleCambioForm = (campo, valor) => {
    setFormData((prev) => ({ ...prev, [campo]: valor }));
    if (errores[campo]) {
      setErrores((prev) => ({ ...prev, [campo]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;

    const nuevosErrores = validarTicket(formData);
    setErrores(nuevosErrores);
    setErrorEnvio("");
    if (Object.keys(nuevosErrores).length > 0) return;

    setEnviando(true);
    try {
      await onCrear(prepararEnvio(formData));
      // resetear formulario
      setFormData(formularioInicial(obtenerUsuario()));
    } catch (error) {
      setErrorEnvio(error.message || "No se pudo registrar el ticket.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section
      aria-labelledby="titulo-formulario-contacto"
      className="lg:col-span-6 border border-white/10 bg-[#0a0a0a]/90 p-5 sm:p-8 space-y-5 sm:space-y-6 shadow-2xl relative"
    >
      <div className="border-b border-white/10 pb-4">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="titulo-formulario-contacto"
            className="text-base font-black uppercase tracking-wider text-white flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 bg-fuchsia-400 inline-block"></span>
            Enviar Solicitud a Soporte
          </h2>
          <span className="text-[9px] uppercase font-bold tracking-widest text-neutral-400 border border-white/10 px-2 py-0.5 bg-white/2">
            Ticket Nuevo
          </span>
        </div>
        <p className="text-neutral-500 text-xs mt-1">
          Completa los datos del requerimiento para que el área de soporte técnico evalúe la incidencia.
        </p>
      </div>

      {/* confirmacion destacada del ticket recien emitido */}
      {ticketGenerado && (
        <div className="border border-emerald-500/40 bg-emerald-950/20 p-4 space-y-2 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
              Ticket #{idVisible(ticketGenerado.id)} Generado con Éxito
            </span>
            <button
              type="button"
              onClick={onCerrarGenerado}
              className="text-neutral-400 hover:text-white text-xs cursor-pointer"
            >
              Cerrar
            </button>
          </div>
          <p className="text-xs text-neutral-200">
            <strong>Asunto:</strong> {ticketGenerado.asunto}
          </p>
          <div className="text-[10px] text-neutral-400 flex items-center gap-3">
            <span>Solicitante: <strong>{ticketGenerado.nombreSolicitante}</strong></span>
            <span>•</span>
            <span>Prioridad: <strong>{ticketGenerado.prioridad}</strong></span>
          </div>
        </div>
      )}

      {/* formulario controlado con validacion propia */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* solicitante y correo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="soporte-nombre" className={ETIQUETA}>
              Nombre del Solicitante
            </label>
            <input
              id="soporte-nombre"
              type="text"
              value={formData.nombreSolicitante}
              onChange={(e) => handleCambioForm("nombreSolicitante", e.target.value)}
              placeholder="Ej: Jorge Almirón"
              className={claseCampo(errores.nombreSolicitante)}
            />
            <MensajeError texto={errores.nombreSolicitante} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="soporte-email" className={ETIQUETA}>
              Correo de Contacto
            </label>
            <input
              id="soporte-email"
              type="text"
              value={formData.email}
              onChange={(e) => handleCambioForm("email", e.target.value)}
              placeholder="Ej: j.almiron@colocolo.cl"
              className={claseCampo(errores.email)}
            />
            <MensajeError texto={errores.email} />
          </div>
        </div>

        {/* departamento, categoria y prioridad */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SelectorOpciones
            id="soporte-departamento"
            etiqueta="Departamento"
            valor={formData.departamento}
            opciones={DEPARTAMENTOS_DISPONIBLES}
            onCambio={(valor) => handleCambioForm("departamento", valor)}
          />
          <SelectorOpciones
            id="soporte-categoria"
            etiqueta="Categoría"
            valor={formData.categoria}
            opciones={CATEGORIAS_DISPONIBLES}
            onCambio={(valor) => handleCambioForm("categoria", valor)}
          />
          <SelectorOpciones
            id="soporte-prioridad"
            etiqueta="Prioridad"
            valor={formData.prioridad}
            opciones={PRIORIDADES_DISPONIBLES}
            onCambio={(valor) => handleCambioForm("prioridad", valor)}
          />
        </div>

        {/* asunto */}
        <div className="space-y-1.5">
          <label htmlFor="soporte-asunto" className={ETIQUETA}>
            Asunto del Requerimiento
          </label>
          <input
            id="soporte-asunto"
            type="text"
            value={formData.asunto}
            onChange={(e) => handleCambioForm("asunto", e.target.value)}
            placeholder="Ej: Falla en la carga de clips tácticos post partido"
            className={claseCampo(errores.asunto)}
          />
          <MensajeError texto={errores.asunto} />
        </div>

        {/* descripcion */}
        <div className="space-y-1.5">
          <label htmlFor="soporte-descripcion" className={ETIQUETA}>
            Descripción Detallada
          </label>
          <textarea
            id="soporte-descripcion"
            rows={4}
            value={formData.descripcion}
            onChange={(e) => handleCambioForm("descripcion", e.target.value)}
            placeholder="Describe los pasos para reproducir el problema o las métricas que necesitas que sean revisadas por el equipo de TI."
            className={`${claseCampo(errores.descripcion)} resize-none`}
          ></textarea>
          <MensajeError texto={errores.descripcion} />
        </div>

        {/* error del servidor al registrar el ticket */}
        {errorEnvio && (
          <p role="alert" className="border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs font-semibold p-3">
            {errorEnvio}
          </p>
        )}

        {/* boton de envio */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={enviando}
            className="w-full bg-white hover:bg-neutral-200 text-black font-black text-xs uppercase tracking-widest py-3 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
          >
            Registrar Ticket en Mesa de Ayuda
          </button>
        </div>
      </form>
    </section>
  );
};

export default FormularioTicket;
