import { CargandoBloques, EstadoError } from "../components/ui/Estados";
import { useSoporte } from "../features/soporte/useSoporte";
import MetricasSoporte from "../features/soporte/MetricasSoporte";
import FormularioTicket from "../features/soporte/FormularioTicket";
import ListaTickets from "../features/soporte/ListaTickets";

// mesa de ayuda: contenedor que une el estado (useSoporte) con el formulario, los kpis y el historial
const Soporte = () => {
  const soporte = useSoporte();
  const { cargando, error, recargar, esAdmin, mensaje, cerrarMensaje } = soporte;

  return (
    <div className="space-y-8 relative">
      {/* cabecera principal minimalista */}
      <header className="animate-fade-in-up stagger-1 border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-2 flex-wrap">
            <span className="inline-block w-1.5 h-1.5 bg-white"></span>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400">
              AlboMetrics // Mesa de Ayuda
            </span>
            <span className="text-[10px] uppercase font-bold tracking-[0.14em] text-neutral-300 border border-white/15 px-2 py-0.5 bg-white/[0.03]">
              Temporada 2026
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
            Soporte Técnico
          </h1>
          <p className="text-neutral-400 text-xs font-medium mt-2">
            Mesa de ayuda, registro de incidencias y asistencia a usuarios
          </p>
        </div>
      </header>

      {/* mensaje de feedback superior (verde = exito, rojo = error del servidor) */}
      {mensaje.texto && (
        <div
          role={mensaje.esError ? "alert" : "status"}
          className={`border p-3.5 text-xs font-bold uppercase tracking-wider flex items-center justify-between animate-fade-in ${
            mensaje.esError
              ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${mensaje.esError ? "bg-rose-400" : "bg-emerald-400"}`}></span>
            <span>{mensaje.texto}</span>
          </div>
          <button
            type="button"
            onClick={cerrarMensaje}
            aria-label="Cerrar mensaje"
            className="text-neutral-400 hover:text-white text-sm ml-4 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* kpis cuantitativos: solo con datos reales ya cargados */}
      {cargando ? (
        <CargandoBloques
          cantidad={4}
          alto="h-28"
          columnas="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          etiqueta="Cargando métricas de soporte"
        />
      ) : (
        !error && <MetricasSoporte metricas={soporte.metricas} esAdmin={esAdmin} />
      )}

      {/* cuerpo principal de dos columnas: formulario de envio + catalogo de tickets */}
      <div className="animate-fade-in-up stagger-3 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* columna izquierda (6 columnas): formulario de contacto controlado */}
        <FormularioTicket
          onCrear={soporte.crearTicket}
          ticketGenerado={soporte.ticketGenerado}
          onCerrarGenerado={() => soporte.setTicketGenerado(null)}
        />

        {/* columna derecha (6 columnas): listado de tickets registrados */}
        <section aria-labelledby="titulo-tickets-registrados" className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 flex-wrap gap-2">
            <h2
              id="titulo-tickets-registrados"
              className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 bg-white inline-block"></span>
              Historial de Solicitudes{cargando || error ? "" : ` (${soporte.ticketsFiltrados.length})`}
            </h2>

            {/* un rol no administrador solo ve los tickets que el mismo creo */}
            <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">
              {esAdmin ? "Gestión de Casos" : "Solo tus solicitudes"}
            </span>
          </div>

          {cargando ? (
            <CargandoBloques cantidad={3} alto="h-36" columnas="grid-cols-1" etiqueta="Cargando solicitudes" />
          ) : error ? (
            <EstadoError error={error} onReintentar={recargar} titulo="No se pudieron cargar las solicitudes" />
          ) : (
            <ListaTickets soporte={soporte} />
          )}
        </section>
      </div>

      {/* pie de pagina institucional */}
      <footer className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-[10px] uppercase tracking-widest text-neutral-500 gap-2">
        <p>AlboMetrics — Soporte Técnico Oficial // Colo-Colo</p>
        <p>Mesa de Ayuda Operativa • Tiempo de atención promedio: 1.8 hrs</p>
      </footer>
    </div>
  );
};

export default Soporte;
