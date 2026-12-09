import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { nombreEsquema } from "./tactica";

const CLASE_ETIQUETA = "block text-[10px] font-bold uppercase tracking-widest text-neutral-400";
const CLASE_CAMPO = "w-full bg-[#050505] border border-white/10 p-3 text-xs text-white focus:outline-none focus:border-white/40";

// marco comun de los modales: portal sobre todo el viewport, bloqueo de scroll y cierre con escape o clic fuera
const Modal = ({ titulo, onCerrar, children }) => {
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

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm animate-fade-in flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="border border-white/10 bg-[#0a0a0a] w-full max-w-md p-5 sm:p-6 space-y-4 shadow-2xl relative my-auto animate-modal-pop max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-sm font-black uppercase tracking-widest text-white">{titulo}</h3>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="text-neutral-400 hover:text-white text-base leading-none cursor-pointer"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
};

// pie comun: error inline y botones del formulario
const PieFormulario = ({ error, enviando, textoGuardar, onCerrar }) => (
  <>
    {error && (
      <p role="alert" className="text-red-400 text-xs font-semibold parpadeo-error">
        {error}
      </p>
    )}
    <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
      <button
        type="button"
        onClick={onCerrar}
        className="px-4 py-2 border border-white/10 text-neutral-300 hover:text-white text-xs font-bold uppercase cursor-pointer"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={enviando}
        className="px-4 py-2 bg-white text-black font-black text-xs uppercase hover:bg-neutral-200 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
      >
        {textoGuardar}
      </button>
    </div>
  </>
);

// envia el formulario y deja el error de la api a la vista dentro del propio modal
const useEnvio = (accion) => {
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async (datos) => {
    setError("");
    setEnviando(true);
    try {
      await accion(datos);
    } catch (errorApi) {
      setError(errorApi.message);
      setEnviando(false);
    }
  };

  return { error, setError, enviando, enviar };
};

// modal para crear un esquema tactico. onCrear recibe { nombre, descripcion, esquemaBaseId } y cierra si todo sale bien.
export const ModalNuevoEsquema = ({ opcionesBase, baseInicialId, onCrear, onCerrar }) => {
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    esquemaBaseId: baseInicialId ?? opcionesBase[0]?.id ?? "",
  });
  const { error, setError, enviando, enviar } = useEnvio(onCrear);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nombre = form.nombre.trim();
    if (!nombre) {
      setError("Debes ingresar un nombre para el nuevo esquema táctico.");
      return;
    }
    if (nombre.length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }
    enviar({ nombre, descripcion: form.descripcion.trim(), esquemaBaseId: form.esquemaBaseId });
  };

  return (
    <Modal titulo="Crear Nuevo Esquema Táctico" onCerrar={onCerrar}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="input-nuevo-nombre" className={CLASE_ETIQUETA}>
            Nombre del Esquema
          </label>
          <input
            id="input-nuevo-nombre"
            type="text"
            maxLength={80}
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            placeholder="Ej: 4-1-4-1 Asfixiante"
            className={CLASE_CAMPO}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="input-nuevo-esquema-base" className={CLASE_ETIQUETA}>
            Esquema Base de Referencia
          </label>
          <select
            id="input-nuevo-esquema-base"
            value={form.esquemaBaseId}
            onChange={(e) => setForm({ ...form, esquemaBaseId: e.target.value })}
            className={CLASE_CAMPO}
          >
            {opcionesBase.map((esquema) => (
              <option key={esquema.id} value={esquema.id}>
                {nombreEsquema(esquema)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="input-nueva-desc" className={CLASE_ETIQUETA}>
            Descripción o Filosofía de Juego
          </label>
          <textarea
            id="input-nueva-desc"
            rows={2}
            maxLength={500}
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            placeholder="Ej: Bloque alto agresivo, desdoblamiento constante de laterales y búsqueda de segundas jugadas."
            className={`${CLASE_CAMPO} resize-none`}
          ></textarea>
        </div>

        <PieFormulario error={error} enviando={enviando} textoGuardar="Guardar Esquema" onCerrar={onCerrar} />
      </form>
    </Modal>
  );
};

// modal para editar nombre y descripcion del esquema activo. onGuardar recibe { nombre, descripcion }.
export const ModalEditarEsquema = ({ esquema, onGuardar, onCerrar }) => {
  const [form, setForm] = useState({ nombre: esquema.nombre || "", descripcion: esquema.descripcion || "" });
  const { error, setError, enviando, enviar } = useEnvio(onGuardar);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nombre = form.nombre.trim();
    if (!nombre) {
      setError("El esquema táctico necesita un nombre.");
      return;
    }
    enviar({ nombre, descripcion: form.descripcion.trim() });
  };

  return (
    <Modal titulo="Editar Esquema Táctico" onCerrar={onCerrar}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="input-editar-nombre" className={CLASE_ETIQUETA}>
            Nombre del Esquema
          </label>
          <input
            id="input-editar-nombre"
            type="text"
            maxLength={80}
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className={CLASE_CAMPO}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="input-editar-desc" className={CLASE_ETIQUETA}>
            Descripción
          </label>
          <textarea
            id="input-editar-desc"
            rows={3}
            maxLength={500}
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            className={`${CLASE_CAMPO} resize-none`}
          ></textarea>
        </div>

        <PieFormulario error={error} enviando={enviando} textoGuardar="Guardar Cambios" onCerrar={onCerrar} />
      </form>
    </Modal>
  );
};
