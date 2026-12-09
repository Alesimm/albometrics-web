import { CargandoBloques, EstadoError } from "../components/ui/Estados";
import { useCalendario } from "../features/calendario/useCalendario";
import ProximoEncuentro from "../features/calendario/ProximoEncuentro";
import FiltrosCalendario from "../features/calendario/FiltrosCalendario";
import PartidoFila from "../features/calendario/PartidoFila";
import NuevoPartidoModal from "../features/calendario/NuevoPartidoModal";

const Calendario = () => {
  // estado y acciones del calendario (los datos llegan de la api o del demo por la misma via)
  const calendario = useCalendario();
  const {
    esAdmin,
    siguientePartido,
    partidosVisibles,
    totalFiltrados,
    pestanaActiva,
    mensajeFeedback,
    esErrorFeedback,
  } = calendario;
  const restantes = totalFiltrados - partidosVisibles.length;

  return (
    <div className="space-y-8 relative">
      {/* cabecera principal minimalista */}
      <header className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-2 flex-wrap">
            <span className="inline-block w-1.5 h-1.5 bg-white"></span>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400">
              AlboMetrics // Fixture y Competiciones
            </span>
            <span className="text-[10px] uppercase font-bold tracking-[0.14em] text-neutral-300 border border-white/15 px-2 py-0.5 bg-white/[0.03]">
              Temporada 2026
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
            Calendario de Partidos
          </h1>
          <p className="text-neutral-400 text-xs font-medium mt-2">
            Programación oficial, resultados y resumen de encuentros
          </p>
        </div>

        {/* boton de accion para programar nuevo partido (solo admin) */}
        <div className="flex items-center gap-3">
          {esAdmin ? (
            <button
              type="button"
              onClick={calendario.abrirModal}
              className="text-[10px] uppercase font-extrabold tracking-wider text-black bg-white hover:bg-neutral-200 px-4 py-2.5 transition-colors cursor-pointer"
            >
              + Programar Partido
            </button>
          ) : (
            <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 border border-white/15 px-3 py-2 bg-white/2">
              Modo Consulta
            </span>
          )}
        </div>
      </header>

      {/* mensaje de feedback */}
      {mensajeFeedback && (
        <div
          className={`border p-3.5 text-xs font-bold uppercase tracking-wider flex items-center justify-between animate-fade-in ${
            esErrorFeedback
              ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${esErrorFeedback ? "bg-rose-400" : "bg-emerald-400"}`}></span>
            <span>{mensajeFeedback}</span>
          </div>
          <button
            type="button"
            onClick={calendario.cerrarMensaje}
            aria-label="Cerrar mensaje"
            className="text-neutral-400 hover:text-white text-sm ml-4 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {calendario.cargando ? (
        <CargandoBloques cantidad={5} alto="h-20" columnas="grid-cols-1" etiqueta="Cargando calendario" />
      ) : calendario.error ? (
        <EstadoError
          error={calendario.error}
          onReintentar={calendario.recargar}
          titulo="No se pudo cargar el calendario"
        />
      ) : (
        <>
          {/* tarjeta destacada: proximo desafio oficial */}
          {siguientePartido && pestanaActiva !== "anteriores" && <ProximoEncuentro partido={siguientePartido} />}

          <FiltrosCalendario
            pestanaActiva={pestanaActiva}
            onCambiarPestana={calendario.cambiarPestana}
            contadores={calendario.contadores}
            filtros={calendario.filtros}
            onCambiarFiltro={calendario.cambiarFiltro}
            onLimpiar={calendario.limpiarFiltros}
            torneos={calendario.torneos}
          />

          {/* listado de partidos */}
          <section aria-labelledby="titulo-listado-partidos" className="space-y-3">
            <h2 id="titulo-listado-partidos" className="sr-only">
              Listado de Encuentros
            </h2>

            {totalFiltrados === 0 ? (
              <div className="border border-white/10 bg-[#0a0a0a]/80 p-12 text-center space-y-3">
                <p className="text-white font-bold uppercase tracking-wider text-sm">
                  No se encontraron partidos con los filtros seleccionados
                </p>
                <p className="text-neutral-400 text-xs">
                  Intenta cambiar los parámetros de búsqueda o selecciona otra pestaña.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {partidosVisibles.map((partido) => (
                  <PartidoFila
                    key={partido.id}
                    partido={partido}
                    estaExpandido={calendario.partidoDetalleId === partido.id}
                    onAlternarFicha={() => calendario.alternarFicha(partido.id)}
                    puedeEliminar={calendario.puedeEliminar(partido)}
                    confirmandoEliminar={calendario.confirmarEliminarId === partido.id}
                    onPedirEliminar={() => calendario.setConfirmarEliminarId(partido.id)}
                    onConfirmarEliminar={() => calendario.eliminarPartido(partido)}
                    onCancelarEliminar={() => calendario.setConfirmarEliminarId(null)}
                  />
                ))}
              </div>
            )}

            {/* listas largas (ej. toda la temporada): se muestran por tandas */}
            {restantes > 0 && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-[10px] uppercase font-bold tracking-widest text-neutral-500">
                  Mostrando {partidosVisibles.length} de {totalFiltrados} partidos
                </p>
                <button
                  type="button"
                  onClick={calendario.verMas}
                  className="text-[10px] uppercase font-bold tracking-widest text-white border border-white/20 px-4 py-2 hover:bg-white hover:text-black transition-colors cursor-pointer"
                >
                  Ver más ({restantes})
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {/* modal para programar nuevo partido */}
      {calendario.modalNuevoPartido && (
        <NuevoPartidoModal
          form={calendario.formNuevo}
          errores={calendario.erroresForm}
          guardando={calendario.guardando}
          onCambiar={calendario.cambiarCampoForm}
          onGuardar={calendario.guardarNuevoPartido}
          onCerrar={calendario.cerrarModal}
        />
      )}
    </div>
  );
};

export default Calendario;
