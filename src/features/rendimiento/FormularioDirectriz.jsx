import { useState } from "react";

const AREAS = ["Táctica", "Física", "Técnica", "Psicológica"];
const PRIORIDADES = ["Alta", "Media", "Baja"];

// si la directriz trae un valor que no esta en la lista (ej. "Estrategia"), se agrega para no cambiarlo al editar
const conValorActual = (opciones, valor) => (opciones.includes(valor) ? opciones : [valor, ...opciones]);

const estadoInicial = (directriz) => ({
  area: directriz?.area || "Táctica",
  prioridad: directriz?.prioridad || "Alta",
  calificacion: String(directriz?.calificacion || (directriz ? "8.0" : "8.5")),
  indicacion: directriz?.indicacion || directriz?.comentario || "",
});

const CLASE_ETIQUETA = "block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-1";
const CLASE_CAMPO =
  "w-full bg-[#0a0a0a] border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-white/30";

// formulario controlado para crear una directriz tactica o editar la que llega en `directriz`.
// onGuardar recibe { area, prioridad, calificacion, indicacion } y devuelve true si se guardo.
const FormularioDirectriz = ({ directriz = null, onGuardar, onCancelar }) => {
  const [form, setForm] = useState(() => estadoInicial(directriz));
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  const cambiar = (campo) => (e) => setForm((previo) => ({ ...previo, [campo]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (guardando) return;

    const nuevosErrores = {};

    const indicacionLimpia = form.indicacion.trim();
    if (!indicacionLimpia) {
      nuevosErrores.indicacion = "La directriz o recomendación táctica no puede estar vacía.";
    } else if (indicacionLimpia.length < 5) {
      nuevosErrores.indicacion = "La indicación debe tener al menos 5 caracteres descriptivos.";
    }

    const notaNum = Number(form.calificacion);
    if (!form.calificacion.trim() || isNaN(notaNum) || notaNum < 1 || notaNum > 10) {
      nuevosErrores.calificacion = "La calificación debe estar entre 1 y 10.";
    }

    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setGuardando(true);
    const guardado = await onGuardar({
      area: form.area,
      prioridad: form.prioridad,
      calificacion: Number(notaNum.toFixed(1)),
      indicacion: indicacionLimpia,
    });
    // si se guardo, quien usa el formulario lo cierra; si fallo queda abierto para reintentar
    if (!guardado) setGuardando(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-white/15 bg-white/2 p-5 space-y-4 animate-fade-in"
      noValidate
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="form-area" className={CLASE_ETIQUETA}>
            Área Táctica
          </label>
          <select id="form-area" value={form.area} onChange={cambiar("area")} className={CLASE_CAMPO}>
            {conValorActual(AREAS, form.area).map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="form-prioridad" className={CLASE_ETIQUETA}>
            Prioridad
          </label>
          <select
            id="form-prioridad"
            value={form.prioridad}
            onChange={cambiar("prioridad")}
            className={CLASE_CAMPO}
          >
            {conValorActual(PRIORIDADES, form.prioridad).map((prioridad) => (
              <option key={prioridad} value={prioridad}>
                {prioridad}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="form-calificacion" className={CLASE_ETIQUETA}>
            Calificación (1 a 10)
          </label>
          <input
            id="form-calificacion"
            type="text"
            value={form.calificacion}
            onChange={cambiar("calificacion")}
            className={`${CLASE_CAMPO} font-mono`}
            placeholder="8.5"
          />
          {errores.calificacion && (
            <p className="text-red-400 text-[11px] mt-1">{errores.calificacion}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="form-indicacion" className={CLASE_ETIQUETA}>
          Directriz o recomendación táctica
        </label>
        <textarea
          id="form-indicacion"
          rows="3"
          maxLength={1000}
          value={form.indicacion}
          onChange={cambiar("indicacion")}
          placeholder="Escribe la recomendación táctica detallada para el jugador..."
          className="w-full bg-[#0a0a0a] border border-white/10 p-3 text-xs text-white focus:outline-none focus:border-white/30"
        />
        {errores.indicacion && (
          <p className="text-red-400 text-[11px] mt-1">{errores.indicacion}</p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancelar}
          className="px-3.5 py-1.5 border border-white/10 text-neutral-400 hover:text-white text-xs uppercase font-bold tracking-wider cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={guardando}
          className="px-4 py-1.5 bg-white text-black hover:bg-neutral-200 text-xs uppercase font-extrabold tracking-wider cursor-pointer disabled:opacity-60 disabled:cursor-wait"
        >
          {directriz ? "Actualizar Directriz" : "Guardar Directriz"}
        </button>
      </div>
    </form>
  );
};

export default FormularioDirectriz;
