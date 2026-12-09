import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { puedeGestionarTactica, puedeEliminarRegistros } from "../../data/authData";
import { FORMACIONES_OFICIALES } from "../../data/formacionesData";
import { api } from "../../services/api";
import { useRecurso } from "../../hooks/useRecurso";
import {
  crearPizarra,
  cuerpoPizarra,
  calcularPosiciones,
  mediaDelOnce,
  esCompatible,
  intercambiar,
  nombreEsquema,
  textoPosicion,
} from "./tactica";

const VACIO = [];
const sinMensaje = { texto: "", esError: false };

// mensaje inline que se borra solo: uno nuevo cancela el borrado del anterior
function useMensajeTemporal(duracion = 3500) {
  const [mensaje, setMensaje] = useState(sinMensaje);
  const timerRef = useRef(null);

  const cerrar = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setMensaje(sinMensaje);
  }, []);

  const mostrar = useCallback(
    (texto, esError = false) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setMensaje({ texto, esError });
      timerRef.current = setTimeout(() => setMensaje(sinMensaje), duracion);
    },
    [duracion]
  );

  // limpia el timer al salir de la vista
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return [mensaje, mostrar, cerrar];
}

// estado y acciones de la pizarra tactica: esquemas guardados, pizarra editable, sustituciones y permisos
export function useFormaciones() {
  // esquemas desde /api/v1/formaciones (o desde el adaptador local en el modo demo visual)
  const {
    datos: esquemas,
    cargando,
    error,
    recargar,
    actualizar: setEsquemas,
  } = useRecurso("formaciones", "/api/v1/formaciones", (res) => res.formaciones ?? []);
  const puedeEditar = puedeGestionarTactica();
  const puedeEliminar = puedeEliminarRegistros();

  // pizarra: copia editable del esquema activo (titulares, suplentes y los 4 parametros).
  // lo que el usuario mueve vive aqui hasta que pulsa "guardar configuracion".
  const [pizarra, setPizarra] = useState(null);
  const [titularId, setTitularId] = useState(null);
  const [suplenteId, setSuplenteId] = useState(null);

  // true mientras se arrastra un slider, para que las fichas respondan sin retraso
  const [ajustandoSlider, setAjustandoSlider] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // feedback: banner superior. aviso: mensaje dentro de la bandeja de suplentes, junto a la accion.
  const [feedback, mostrarFeedback, cerrarFeedback] = useMensajeTemporal(3500);
  const [aviso, mostrarAviso, cerrarAviso] = useMensajeTemporal(4500);

  // sincroniza la pizarra con la cache sin pisar lo que el usuario aun no guarda:
  // - primera carga, o el esquema activo ya no existe: se carga el primero de la lista (o nada si esta vacia).
  // - el esquema activo cambio en el servidor: se recarga solo si no hay cambios locales pendientes.
  // una recarga en segundo plano con los mismos datos conserva la referencia y no entra aqui.
  const listo = !cargando && !error;
  const esquemaActual = pizarra ? esquemas.find((e) => e.id === pizarra.base.id) : undefined;
  if (listo) {
    if (!esquemaActual) {
      if (esquemas.length > 0) setPizarra(crearPizarra(esquemas[0]));
      else if (pizarra) setPizarra(null);
    } else if (esquemaActual !== pizarra.base) {
      setPizarra(pizarra.hayCambios ? { ...pizarra, base: esquemaActual } : crearPizarra(esquemaActual));
    }
  }

  const titulares = pizarra?.titulares ?? VACIO;
  const suplentes = pizarra?.suplentes ?? VACIO;
  const alturaBloque = pizarra?.alturaBloque;
  const anchuraEquipo = pizarra?.anchuraEquipo;

  const posiciones = useMemo(
    () => calcularPosiciones(titulares, alturaBloque, anchuraEquipo),
    [titulares, alturaBloque, anchuraEquipo]
  );
  const mediaTitular = useMemo(() => mediaDelOnce(titulares), [titulares]);

  // la seleccion se guarda por id: si el jugador sale de la lista, deja de estar seleccionado
  const titularSeleccionado = titulares.find((t) => t.id === titularId) || null;
  const suplenteElegido = suplentes.find((s) => s.id === suplenteId) || null;

  // sin esquemas guardados se ofrecen las plantillas oficiales como punto de partida
  const opcionesBase = esquemas.length > 0 ? esquemas : FORMACIONES_OFICIALES;

  const limpiarSeleccion = () => {
    setTitularId(null);
    setSuplenteId(null);
  };

  // cambiar formacion activa (descarta lo no guardado de la anterior)
  const cambiarFormacion = (id) => {
    const esquema = esquemas.find((e) => e.id === id);
    if (!esquema) return;
    setAjustandoSlider(false);
    setPizarra(crearPizarra(esquema));
    limpiarSeleccion();
    cerrarAviso();
  };

  const cambiarParametro = (clave, valor) => {
    setPizarra((p) => (p ? { ...p, [clave]: valor, hayCambios: true } : p));
  };

  // ejecutar sustitucion (por toques o por arrastre). devuelve false si las demarcaciones no calzan.
  const sustituir = (suplente, titular) => {
    if (!esCompatible(suplente, titular)) {
      mostrarAviso(
        `Incompatibilidad táctica: No puedes colocar a un ${textoPosicion(suplente)} en la posición de ${textoPosicion(titular)}. Respeta las demarcaciones tácticas.`,
        true
      );
      return false;
    }

    setPizarra((p) => (p ? { ...p, ...intercambiar(p.titulares, p.suplentes, suplente, titular), hayCambios: true } : p));
    // la seleccion se limpia: el siguiente cambio parte de cero y un toque suelto no repite la sustitucion
    limpiarSeleccion();
    mostrarAviso(`Sustitución realizada: ingresó ${suplente.nombre} (#${suplente.dorsal}) por ${titular.nombre}.`);
    return true;
  };

  // toque sobre un titular: completa la sustitucion si ya hay un suplente elegido; si no, lo selecciona
  const tocarTitular = (titular) => {
    if (suplenteElegido) {
      sustituir(suplenteElegido, titular);
      return;
    }
    setTitularId((actual) => (actual === titular.id ? null : titular.id));
  };

  // toque sobre un suplente: completa la sustitucion si ya hay un titular seleccionado; si no, lo deja elegido
  const tocarSuplente = (suplente) => {
    if (titularSeleccionado) {
      sustituir(suplente, titularSeleccionado);
      return;
    }
    setSuplenteId((actual) => (actual === suplente.id ? null : suplente.id));
  };

  // guardar la pizarra (parametros, titulares y suplentes) en la propia formacion
  const guardarConfiguracion = async () => {
    if (!puedeEditar || !pizarra || guardando) return;
    const enviada = pizarra;
    setGuardando(true);
    try {
      const res = await api.put(`/api/v1/formaciones/${enviada.base.id}`, cuerpoPizarra(enviada));
      setEsquemas((prev) => prev.map((f) => (f.id === res.formacion.id ? res.formacion : f)));
      // si el usuario siguio moviendo cosas mientras se guardaba, esos cambios siguen pendientes
      setPizarra((p) => (p === enviada ? { ...p, hayCambios: false } : p));
      mostrarFeedback("Configuración táctica y parámetros del partido guardados correctamente.");
    } catch (errorGuardado) {
      mostrarFeedback(errorGuardado.message, true);
    } finally {
      setGuardando(false);
    }
  };

  // volver a lo ultimo que se guardo del esquema activo
  const restablecer = () => {
    if (!esquemaActual) return;
    setPizarra(crearPizarra(esquemaActual));
    limpiarSeleccion();
    cerrarAviso();
    mostrarFeedback("Alineación y posiciones restablecidas a la última configuración guardada.");
  };

  // crear esquema (crud: create). lanza el error de la api para que el formulario lo muestre.
  const crearEsquema = async ({ nombre, descripcion, esquemaBaseId }) => {
    if (!puedeEditar) return;
    const base = opcionesBase.find((e) => e.id === esquemaBaseId) || opcionesBase[0];
    // si la base es el esquema activo se copia la pizarra tal como esta en pantalla
    const origen = pizarra && base.id === pizarra.base.id ? pizarra : crearPizarra(base);

    const res = await api.post("/api/v1/formaciones", {
      nombre,
      descripcion: descripcion || `Variante táctica personalizada basada en ${nombreEsquema(base)}.`,
      ...cuerpoPizarra(origen),
    });

    // el id definitivo es el que genera la api
    setEsquemas((prev) => [...prev, res.formacion]);
    setPizarra(crearPizarra(res.formacion));
    limpiarSeleccion();
    mostrarFeedback(`Nuevo esquema táctico "${nombreEsquema(res.formacion)}" creado exitosamente.`);
  };

  // editar nombre y descripcion del esquema activo (crud: update). no toca la pizarra.
  const editarEsquema = async ({ nombre, descripcion }) => {
    if (!puedeEditar || !esquemaActual) return;
    const res = await api.put(`/api/v1/formaciones/${esquemaActual.id}`, {
      nombre,
      ...(descripcion ? { descripcion } : {}),
    });
    setEsquemas((prev) => prev.map((f) => (f.id === res.formacion.id ? res.formacion : f)));
    mostrarFeedback(`Esquema táctico "${nombreEsquema(res.formacion)}" actualizado.`);
  };

  // eliminar esquema (crud: delete). la pizarra pasa sola al primero que quede.
  const eliminarEsquema = async (id) => {
    if (!puedeEliminar) return;
    try {
      await api.delete(`/api/v1/formaciones/${id}`);
    } catch (errorBaja) {
      mostrarFeedback(errorBaja.message, true);
      return;
    }
    setEsquemas((prev) => prev.filter((f) => f.id !== id));
    limpiarSeleccion();
    mostrarFeedback("Esquema táctico personalizado eliminado de la pizarra.");
  };

  return {
    esquemas,
    cargando,
    error,
    recargar,
    puedeEditar,
    puedeEliminar,
    esquemaActual,
    pizarra,
    titulares,
    suplentes,
    posiciones,
    mediaTitular,
    opcionesBase,
    titularSeleccionado,
    suplenteElegido,
    ajustandoSlider,
    setAjustandoSlider,
    guardando,
    feedback,
    cerrarFeedback,
    aviso,
    cerrarAviso,
    cambiarFormacion,
    cambiarParametro,
    sustituir,
    tocarTitular,
    tocarSuplente,
    guardarConfiguracion,
    restablecer,
    crearEsquema,
    editarEsquema,
    eliminarEsquema,
  };
}
