import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { obtenerRendimientoJugador } from "../../data/plantelData";
import { puedeGestionarTactica } from "../../data/authData";
import { api } from "../../services/api";
import { useRecurso } from "../../hooks/useRecurso";

const SIN_DIRECTRICES = [];

const directricesDe = (jugador) =>
  Array.isArray(jugador?.directrices) ? jugador.directrices : SIN_DIRECTRICES;

// deja al jugador con su nueva lista de directrices y recalcula el resumen que entrega /api/v2/jugadores
const conDirectrices = (jugador, directrices) => {
  const suma = directrices.reduce((acc, d) => acc + Number(d.calificacion || 0), 0);
  return {
    ...jugador,
    directrices,
    totalDirectrices: directrices.length,
    promedioCalificacion:
      directrices.length > 0 ? Number((suma / directrices.length).toFixed(1)) : 0,
  };
};

const texto = (valor) => String(valor ?? "").toLowerCase();

// estado y acciones de la pantalla de analisis individual
export function useRendimiento() {
  // plantel con directrices anidadas desde /api/v2/jugadores (o desde el adaptador local en el modo demo visual)
  const {
    datos: plantel,
    cargando,
    error,
    recargar,
    actualizar: setPlantel,
  } = useRecurso("jugadores", "/api/v2/jugadores", (res) =>
    Array.isArray(res.jugadores) ? res.jugadores : []
  );
  const puedeEditar = puedeGestionarTactica();

  // id del jugador seleccionado (vacio hasta que se elige uno) y texto del buscador
  const [jugadorId, setJugadorId] = useState("");
  const [busqueda, setBusqueda] = useState("");

  // mensaje inline de feedback (sin alert ni popups)
  const [mensaje, setMensaje] = useState({ texto: "", esError: false });

  // un solo timer: un mensaje nuevo cancela el borrado del anterior
  const timerMensajeRef = useRef(null);

  const cerrarMensaje = useCallback(() => setMensaje({ texto: "", esError: false }), []);

  const mostrarMensaje = useCallback(
    (textoMensaje, esError = false) => {
      setMensaje({ texto: textoMensaje, esError });
      if (timerMensajeRef.current) clearTimeout(timerMensajeRef.current);
      timerMensajeRef.current = setTimeout(cerrarMensaje, 3500);
    },
    [cerrarMensaje]
  );

  // limpia el timer al salir de la vista
  useEffect(() => {
    return () => {
      if (timerMensajeRef.current) clearTimeout(timerMensajeRef.current);
    };
  }, []);

  // jugador actual seleccionado (null si aun no se ha seleccionado ninguno)
  const jugador = useMemo(
    () => (jugadorId ? plantel.find((j) => j.id === jugadorId) || null : null),
    [plantel, jugadorId]
  );

  // radar, indicadores y partidos recientes del jugador seleccionado
  const rendimiento = useMemo(() => obtenerRendimientoJugador(jugador), [jugador]);

  // lista filtrada para el buscador
  const jugadoresFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return plantel;
    return plantel.filter(
      (j) => texto(j.nombre).includes(q) || texto(j.dorsal).includes(q) || texto(j.posicion).includes(q)
    );
  }, [plantel, busqueda]);

  const seleccionarJugador = useCallback((id) => {
    setJugadorId(id);
    setBusqueda("");
  }, []);

  // aplica un cambio a las directrices de un jugador dentro del plantel en cache
  const cambiarDirectrices = useCallback(
    (id, cambio) => {
      setPlantel((previo) =>
        previo.map((j) => (j.id === id ? conDirectrices(j, cambio(directricesDe(j))) : j))
      );
    },
    [setPlantel]
  );

  // crea una directriz (o la edita si llega su id). devuelve true cuando se guardo
  const guardarDirectriz = async (datos, directrizId = null) => {
    if (!jugador || !puedeEditar) return false;

    try {
      if (directrizId) {
        const res = await api.put(`/api/v1/directrices/${directrizId}`, datos);
        cambiarDirectrices(jugador.id, (lista) =>
          lista.map((d) => (d.id === directrizId ? { ...d, ...res.directriz } : d))
        );
      } else {
        const res = await api.post(`/api/v1/jugadores/${jugador.id}/directrices`, datos);
        // sin la directriz en la respuesta se vuelve a pedir el plantel para no mostrar datos a medias
        if (res.directriz) cambiarDirectrices(jugador.id, (lista) => [res.directriz, ...lista]);
        else recargar();
      }
    } catch (errorGuardado) {
      mostrarMensaje(errorGuardado.message, true);
      return false;
    }

    mostrarMensaje(
      directrizId
        ? "Directriz táctica actualizada correctamente."
        : `Directriz táctica registrada para ${jugador.nombre}.`
    );
    return true;
  };

  // elimina una directriz (la confirmacion inline ocurre antes, en la lista)
  const eliminarDirectriz = async (directrizId) => {
    if (!jugador || !puedeEditar) return;

    try {
      await api.delete(`/api/v1/directrices/${directrizId}`);
    } catch (errorBaja) {
      mostrarMensaje(errorBaja.message, true);
      return;
    }

    cambiarDirectrices(jugador.id, (lista) => lista.filter((d) => d.id !== directrizId));
    mostrarMensaje("Directriz táctica eliminada del plan del jugador.");
  };

  return {
    plantel,
    cargando,
    error,
    recargar,
    puedeEditar,
    busqueda,
    setBusqueda,
    jugadoresFiltrados,
    jugador,
    directrices: directricesDe(jugador),
    rendimiento,
    seleccionarJugador,
    guardarDirectriz,
    eliminarDirectriz,
    mensaje,
    cerrarMensaje,
  };
}
