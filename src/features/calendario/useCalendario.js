import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { puedeGestionarPlantel } from "../../data/authData";
import { api } from "../../services/api";
import { useRecurso } from "../../hooks/useRecurso";
import {
  TAMANO_PAGINA,
  TORNEOS_BASE,
  FORM_PARTIDO_VACIO,
  separarPartidos,
  validarPartido,
} from "./partidos";

const FILTROS_INICIALES = { torneo: "todos", condicion: "todos", busqueda: "" };

// estado y acciones de la pantalla de calendario y fixture
export function useCalendario() {
  // partidos desde /api/v1/partidos (o desde el adaptador local en el modo demo visual)
  const {
    datos: partidos,
    cargando,
    error,
    recargar,
    actualizar: setPartidos,
  } = useRecurso("partidos", "/api/v1/partidos", (res) => res.partidos);
  const esAdmin = puedeGestionarPlantel();

  // pestana activa: "proximos" | "anteriores" | "todos"
  const [pestanaActiva, setPestanaActiva] = useState("proximos");
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);

  // cuantos partidos del listado estan a la vista (crece con "ver mas")
  const [limite, setLimite] = useState(TAMANO_PAGINA);

  // partido con la ficha desplegada y partido que espera confirmacion de borrado
  const [partidoDetalleId, setPartidoDetalleId] = useState(null);
  const [confirmarEliminarId, setConfirmarEliminarId] = useState(null);

  // modal para programar un nuevo partido (el borrador se conserva si se cierra sin guardar)
  const [modalNuevoPartido, setModalNuevoPartido] = useState(false);
  const [formNuevo, setFormNuevo] = useState(FORM_PARTIDO_VACIO);
  const [erroresForm, setErroresForm] = useState({});
  const [guardando, setGuardando] = useState(false);

  // mensaje inline de feedback (sin alert ni popups)
  const [mensajeFeedback, setMensajeFeedback] = useState("");
  const [esErrorFeedback, setEsErrorFeedback] = useState(false);

  // un solo timer: un mensaje nuevo cancela el borrado del anterior
  const timerMensajeRef = useRef(null);

  const cerrarMensaje = useCallback(() => {
    setMensajeFeedback("");
    setEsErrorFeedback(false);
  }, []);

  const mostrarMensaje = useCallback(
    (texto, esError = false) => {
      setMensajeFeedback(texto);
      setEsErrorFeedback(esError);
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

  // la api no garantiza el orden cuando entrega todo junto: se separa y ordena en el cliente
  const { proximos, anteriores } = useMemo(() => separarPartidos(partidos), [partidos]);

  // torneos del filtro: los habituales mas cualquier otro que traigan los datos
  const torneos = useMemo(
    () => [...new Set([...TORNEOS_BASE, ...partidos.map((p) => p.torneo).filter(Boolean)])],
    [partidos]
  );

  // lista de partidos filtrados segun pestana, torneo, localia y texto
  const partidosFiltrados = useMemo(() => {
    const base =
      pestanaActiva === "proximos"
        ? proximos
        : pestanaActiva === "anteriores"
        ? anteriores
        : [...proximos, ...anteriores];
    const texto = filtros.busqueda.trim().toLowerCase();

    return base.filter((partido) => {
      if (filtros.torneo !== "todos" && partido.torneo !== filtros.torneo) return false;
      if (filtros.condicion !== "todos" && partido.condicion !== filtros.condicion) return false;

      // busqueda por texto (rival o estadio)
      if (texto) {
        const coincideRival = (partido.rival || "").toLowerCase().includes(texto);
        const coincideEstadio = (partido.estadio || "").toLowerCase().includes(texto);
        if (!coincideRival && !coincideEstadio) return false;
      }

      return true;
    });
  }, [proximos, anteriores, pestanaActiva, filtros]);

  // al cambiar de pestana o de filtro el listado vuelve a mostrar solo la primera tanda
  const cambiarPestana = (pestana) => {
    setPestanaActiva(pestana);
    setPartidoDetalleId(null);
    setConfirmarEliminarId(null);
    setLimite(TAMANO_PAGINA);
  };

  const cambiarFiltro = (campo, valor) => {
    setFiltros((previo) => ({ ...previo, [campo]: valor }));
    setLimite(TAMANO_PAGINA);
  };

  const limpiarFiltros = () => {
    setFiltros(FILTROS_INICIALES);
    setLimite(TAMANO_PAGINA);
  };

  const abrirModal = useCallback(() => setModalNuevoPartido(true), []);
  const cerrarModal = useCallback(() => setModalNuevoPartido(false), []);

  const cambiarCampoForm = (campo, valor) => setFormNuevo((previo) => ({ ...previo, [campo]: valor }));

  // crear nuevo partido (crud: create)
  const guardarNuevoPartido = async (e) => {
    e.preventDefault();
    if (!esAdmin || guardando) return;

    const errores = validarPartido(formNuevo);
    setErroresForm(errores);
    if (Object.keys(errores).length > 0) return;

    const sigla = formNuevo.siglaRival.trim().toUpperCase();
    const relevancia = formNuevo.relevancia.trim();

    // solo viaja lo que el usuario ingreso: el id, la sigla por defecto, el estado y el arbitro los completa la api
    const nuevo = {
      tipo: "proximo",
      rival: formNuevo.rival.trim(),
      ...(sigla ? { siglaRival: sigla } : {}),
      condicion: formNuevo.condicion,
      torneo: formNuevo.torneo,
      fecha: formNuevo.fecha.trim(),
      hora: formNuevo.hora.trim(),
      estadio: formNuevo.estadio.trim(),
      ...(formNuevo.condicion === "Local" ? { ciudad: "Santiago" } : {}),
      ...(relevancia ? { relevancia } : {}),
    };

    setGuardando(true);
    try {
      const res = await api.post("/api/v1/partidos", nuevo);
      setPartidos((prev) => [...prev, res.partido]);
    } catch (errorGuardado) {
      // el aviso tambien va dentro del modal, que tapa el banner de la pagina
      setErroresForm({ general: errorGuardado.message });
      mostrarMensaje(errorGuardado.message, true);
      return;
    } finally {
      setGuardando(false);
    }

    setModalNuevoPartido(false);
    setFormNuevo(FORM_PARTIDO_VACIO);
    setErroresForm({});
    mostrarMensaje(`Partido contra ${nuevo.rival} programado exitosamente en el calendario.`);
  };

  // solo el admin puede eliminar, y solo partidos que aun no se juegan
  const puedeEliminar = (partido) => esAdmin && partido.tipo === "proximo";

  // eliminar partido (crud: delete), ya confirmado inline
  const eliminarPartido = async (partido) => {
    if (!puedeEliminar(partido)) return;

    try {
      await api.delete(`/api/v1/partidos/${partido.id}`);
    } catch (errorBorrado) {
      setConfirmarEliminarId(null);
      mostrarMensaje(errorBorrado.message, true);
      return;
    }

    setPartidos((prev) => prev.filter((p) => p.id !== partido.id));
    setConfirmarEliminarId(null);
    if (partidoDetalleId === partido.id) setPartidoDetalleId(null);
    mostrarMensaje(`Partido contra ${partido.rival} eliminado del calendario.`);
  };

  return {
    cargando,
    error,
    recargar,
    esAdmin,

    // datos listos para mostrar
    siguientePartido: proximos[0] || null,
    partidosVisibles: partidosFiltrados.slice(0, limite),
    totalFiltrados: partidosFiltrados.length,
    contadores: { proximos: proximos.length, anteriores: anteriores.length, todos: proximos.length + anteriores.length },
    torneos,

    // pestanas, filtros y paginado
    pestanaActiva,
    cambiarPestana,
    filtros,
    cambiarFiltro,
    limpiarFiltros,
    verMas: () => setLimite((previo) => previo + TAMANO_PAGINA),

    // ficha y borrado
    partidoDetalleId,
    alternarFicha: (id) => setPartidoDetalleId((actual) => (actual === id ? null : id)),
    puedeEliminar,
    confirmarEliminarId,
    setConfirmarEliminarId,
    eliminarPartido,

    // modal de nuevo partido
    modalNuevoPartido,
    abrirModal,
    cerrarModal,
    formNuevo,
    erroresForm,
    guardando,
    cambiarCampoForm,
    guardarNuevoPartido,

    // feedback inline
    mensajeFeedback,
    esErrorFeedback,
    cerrarMensaje,
  };
}
