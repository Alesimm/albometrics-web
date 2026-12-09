import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { api } from "../../services/api";
import { useRecurso } from "../../hooks/useRecurso";
import { puedeGestionarTactica, puedeEliminarRegistros } from "../../data/authData";
import { ESTADO_BAJA, ESTADO_REINTEGRO, ESTADO_ALTA } from "./constantes";

// texto en minusculas que tolera campos vacios (null o ausentes) en datos reales
const minusculas = (valor) => String(valor ?? "").toLowerCase();

// estado y acciones del centro medico: fichas clinicas, plantel para el formulario, filtros y mensajes
export function useMedico() {
  const fichas = useRecurso("medico", "/api/v1/medico", (res) => res.registros);
  // mismo nombre y ruta que la vista plantel: ambas comparten la cache de jugadores
  const jugadores = useRecurso("jugadores", "/api/v1/jugadores", (res) => res.jugadores);

  const registros = fichas.datos;
  const setRegistros = fichas.actualizar;
  const recargarJugadores = jugadores.recargar;

  const puedeGestionar = puedeGestionarTactica();
  const puedeEliminar = puedeEliminarRegistros();

  // busqueda y filtros
  const [busqueda, setBusqueda] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("Todos");
  const [estadoFiltro, setEstadoFiltro] = useState("Todos");

  // formulario (crear / editar)
  const [modalAbierto, setModalAbierto] = useState(false);
  const [registroEnEdicion, setRegistroEnEdicion] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState("");

  // ficha con una accion en curso (alta o archivo): evita clics repetidos
  const [procesandoId, setProcesandoId] = useState(null);

  // mensaje inline de feedback; un solo timer: un mensaje nuevo cancela el borrado del anterior
  const [mensaje, setMensaje] = useState({ texto: "", esError: false });
  const timerMensajeRef = useRef(null);

  const cerrarMensaje = useCallback(() => {
    if (timerMensajeRef.current) clearTimeout(timerMensajeRef.current);
    setMensaje({ texto: "", esError: false });
  }, []);

  const mostrarMensaje = useCallback((texto, esError = false) => {
    if (timerMensajeRef.current) clearTimeout(timerMensajeRef.current);
    setMensaje({ texto, esError });
    timerMensajeRef.current = setTimeout(() => setMensaje({ texto: "", esError: false }), 3500);
  }, []);

  // limpia el timer al salir de la vista
  useEffect(() => {
    return () => {
      if (timerMensajeRef.current) clearTimeout(timerMensajeRef.current);
    };
  }, []);

  const abrirCrear = () => {
    if (!puedeGestionar) return;
    setRegistroEnEdicion(null);
    setErrorFormulario("");
    setModalAbierto(true);
  };

  const abrirEditar = (registro) => {
    if (!puedeGestionar) return;
    setRegistroEnEdicion(registro);
    setErrorFormulario("");
    setModalAbierto(true);
  };

  const cerrarFormulario = useCallback(() => {
    setModalAbierto(false);
    setRegistroEnEdicion(null);
    setErrorFormulario("");
  }, []);

  // crear o actualizar una ficha. el servidor completa nombre, dorsal y posicion desde el plantel
  // y sincroniza el estado clinico del jugador, por eso despues se recarga el plantel.
  const guardarRegistro = async ({ id, ...campos }) => {
    if (!puedeGestionar || guardando) return;
    setGuardando(true);
    setErrorFormulario("");

    try {
      const res = id ? await api.put(`/api/v1/medico/${id}`, campos) : await api.post("/api/v1/medico", campos);
      const guardado = res.registro;
      setRegistros((prev) => (id ? prev.map((r) => (r.id === guardado.id ? guardado : r)) : [guardado, ...prev]));
      recargarJugadores();
      cerrarFormulario();
      mostrarMensaje(
        id
          ? `Ficha médica de ${guardado.jugadorNombre || "futbolista"} actualizada correctamente.`
          : `Nuevo registro clínico ingresado para ${guardado.jugadorNombre || "futbolista"}.`
      );
    } catch (errorGuardado) {
      // el modal sigue abierto: el error se muestra dentro del formulario para que no quede tapado
      setErrorFormulario(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  };

  const darAlta = async (id) => {
    if (!puedeGestionar || procesandoId) return;
    setProcesandoId(id);

    try {
      const res = await api.patch(`/api/v1/medico/${id}/alta`, {});
      setRegistros((prev) => prev.map((r) => (r.id === id ? res.registro : r)));
      recargarJugadores();
      mostrarMensaje(
        `Alta médica otorgada a ${res.registro.jugadorNombre || "futbolista"}. Habilitado para reintegro competitivo.`
      );
    } catch (errorAlta) {
      mostrarMensaje(errorAlta.message, true);
    } finally {
      setProcesandoId(null);
    }
  };

  // eliminar una ficha (solo admin, confirmado inline en la tarjeta)
  const eliminarRegistro = async (id) => {
    if (!puedeEliminar || procesandoId) return;
    const registro = registros.find((r) => r.id === id);
    setProcesandoId(id);

    try {
      await api.delete(`/api/v1/medico/${id}`);
      setRegistros((prev) => prev.filter((r) => r.id !== id));
      recargarJugadores();
      mostrarMensaje(`Ficha clínica de ${registro?.jugadorNombre || "futbolista"} archivada correctamente.`);
    } catch (errorBaja) {
      mostrarMensaje(errorBaja.message, true);
    } finally {
      setProcesandoId(null);
    }
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setTipoFiltro("Todos");
    setEstadoFiltro("Todos");
  };

  const registrosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return registros.filter((r) => {
      const coincideTipo = tipoFiltro === "Todos" || r.tipoLesion === tipoFiltro;
      const coincideEstado = estadoFiltro === "Todos" || r.estado === estadoFiltro;
      const coincideTexto =
        !texto ||
        [r.jugadorNombre, r.diagnostico, r.tipoLesion, r.medicoTratante].some((campo) =>
          minusculas(campo).includes(texto)
        );

      return coincideTipo && coincideEstado && coincideTexto;
    });
  }, [registros, busqueda, tipoFiltro, estadoFiltro]);

  // metricas globales del area medica
  const metricas = useMemo(
    () => ({
      bajasActivas: registros.filter((r) => r.estado === ESTADO_BAJA).length,
      enReintegro: registros.filter((r) => r.estado === ESTADO_REINTEGRO).length,
      altasMedicas: registros.filter((r) => r.estado === ESTADO_ALTA).length,
    }),
    [registros]
  );

  // la vista necesita las fichas y el plantel: si falla cualquiera de los dos se avisa y se deja reintentar
  const error = fichas.error || jugadores.error;
  const recargar = () => {
    if (fichas.error) fichas.recargar();
    if (jugadores.error) jugadores.recargar();
  };

  return {
    cargando: fichas.cargando || jugadores.cargando,
    error,
    tituloError: fichas.error ? "No se pudieron cargar las fichas médicas" : "No se pudo cargar el plantel",
    recargar,
    plantel: jugadores.datos,
    registrosFiltrados,
    metricas,
    puedeGestionar,
    puedeEliminar,
    filtros: { busqueda, setBusqueda, tipoFiltro, setTipoFiltro, estadoFiltro, setEstadoFiltro, limpiarFiltros },
    formulario: { abierto: modalAbierto, registro: registroEnEdicion, guardando, error: errorFormulario },
    mensaje,
    cerrarMensaje,
    procesandoId,
    abrirCrear,
    abrirEditar,
    cerrarFormulario,
    guardarRegistro,
    darAlta,
    eliminarRegistro,
  };
}
