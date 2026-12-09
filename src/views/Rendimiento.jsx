import { CargandoBloques, EstadoError } from "../components/ui/Estados";
import { useRendimiento } from "../features/rendimiento/useRendimiento";
import BuscadorJugador from "../features/rendimiento/BuscadorJugador";
import EstadoSinJugador from "../features/rendimiento/EstadoSinJugador";
import FichaJugador from "../features/rendimiento/FichaJugador";
import RadarRendimiento from "../features/rendimiento/RadarRendimiento";
import PartidosRecientes from "../features/rendimiento/PartidosRecientes";
import DirectricesJugador from "../features/rendimiento/DirectricesJugador";

// pantalla de analisis individual: contenedor que une el estado (useRendimiento) con sus secciones
const Rendimiento = () => {
  const {
    plantel,
    cargando,
    error,
    recargar,
    puedeEditar,
    busqueda,
    setBusqueda,
    jugadoresFiltrados,
    jugador,
    directrices,
    rendimiento,
    seleccionarJugador,
    guardarDirectriz,
    eliminarDirectriz,
    mensaje,
    cerrarMensaje,
  } = useRendimiento();

  return (
    <div className="space-y-8 relative">
      {/* cabecera principal minimalista */}
      <header className="animate-fade-in-up stagger-1 border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-2 flex-wrap">
            <span className="inline-block w-1.5 h-1.5 bg-white"></span>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400">
              AlboMetrics // Analítica Avanzada
            </span>
            <span className="text-[10px] uppercase font-bold tracking-[0.14em] text-neutral-300 border border-white/15 px-2 py-0.5 bg-white/[0.03]">
              Temporada 2026
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
            Análisis Individual
          </h1>
          <p className="text-neutral-400 text-xs font-medium mt-2">
            Métricas físicas, análisis táctico y seguimiento por futbolista
          </p>
        </div>
      </header>

      {cargando ? (
        <CargandoBloques
          cantidad={2}
          alto="h-72"
          columnas="grid-cols-1 lg:grid-cols-2"
          etiqueta="Cargando plantel"
        />
      ) : error ? (
        <EstadoError error={error} onReintentar={recargar} titulo="No se pudo cargar el plantel" />
      ) : (
        <>
          <BuscadorJugador
            busqueda={busqueda}
            onBuscar={setBusqueda}
            jugadores={jugadoresFiltrados}
            jugadorActivoId={jugador?.id}
            onSeleccionar={seleccionarJugador}
          />

          {!jugador ? (
            <EstadoSinJugador plantel={plantel} onSeleccionar={seleccionarJugador} />
          ) : (
            /* la key reinicia la animacion y los formularios al cambiar de futbolista */
            <div key={jugador.id} className="space-y-8 animate-entrada-suave-jugador">
              <FichaJugador jugador={jugador} rendimiento={rendimiento} />

              {/* grid principal de 2 columnas: radar y partidos recientes */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <RadarRendimiento metricas={rendimiento.radar} />
                <PartidosRecientes
                  partidos={rendimiento.partidosRecientes}
                  promedio={rendimiento.promedioReciente}
                />
              </div>

              <DirectricesJugador
                jugador={jugador}
                directrices={directrices}
                puedeEditar={puedeEditar}
                mensaje={mensaje}
                onCerrarMensaje={cerrarMensaje}
                onGuardar={guardarDirectriz}
                onEliminar={eliminarDirectriz}
              />
            </div>
          )}
        </>
      )}

      {/* pie de pagina */}
      <footer className="pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-[10px] uppercase tracking-widest text-neutral-600 gap-2">
        <p>
          AlboMetrics — Plataforma Oficial // Colo-Colo
        </p>
        <p>Módulo de analítica y optimización táctica individual</p>
      </footer>
    </div>
  );
};

export default Rendimiento;
