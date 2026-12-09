import { CargandoBloques, EstadoError } from "../components/ui/Estados";
import { useMedico } from "../features/medico/useMedico";
import FiltrosMedico from "../features/medico/FiltrosMedico";
import FichaMedica from "../features/medico/FichaMedica";
import RegistroMedicoForm from "../features/medico/RegistroMedicoForm";

// tarjeta de un contador del area medica
const Metrica = ({ titulo, valor, detalle, color }) => (
  <div className="border border-white/10 bg-[#0a0a0a]/80 backdrop-blur-sm p-4">
    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block mb-1">{titulo}</span>
    <p className={`text-3xl font-black font-mono leading-none ${color}`}>{valor}</p>
    <span className="text-[10px] text-neutral-500 tracking-wider mt-1 block">{detalle}</span>
  </div>
);

const CentroMedico = () => {
  // fichas desde /api/v1/medico y plantel desde /api/v1/jugadores (o el adaptador local en el modo demo visual)
  const medico = useMedico();
  const { cargando, error, metricas, mensaje, formulario, filtros, registrosFiltrados } = medico;

  // sin datos cargados los contadores muestran una raya en vez de un cero que no es real
  const listo = !cargando && !error;
  const contador = (valor) => (listo ? valor : "–");

  return (
    <div className="space-y-8 relative">
      {/* cabecera principal minimalista */}
      <header className="animate-fade-in-up stagger-1 border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-2 flex-wrap">
            <span className="inline-block w-1.5 h-1.5 bg-white"></span>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400">
              AlboMetrics // Área Médica y Kinesiología
            </span>
            <span className="text-[10px] uppercase font-bold tracking-[0.14em] text-neutral-300 border border-white/15 px-2 py-0.5 bg-white/[0.03]">
              Temporada 2026
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
            Centro Médico
          </h1>
          <p className="text-neutral-400 text-xs font-medium mt-2">
            Control de lesiones, tratamientos kinésicos y altas médicas
          </p>
        </div>

        {/* accion principal: nueva ficha (admin y cuerpo tecnico), disponible cuando ya cargo el plantel */}
        {medico.puedeGestionar && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!listo}
              onClick={medico.abrirCrear}
              className="flex items-center gap-2 bg-white text-black hover:bg-neutral-200 text-xs uppercase font-black tracking-widest px-4 py-2.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="text-base leading-none font-black">+</span>
              <span>Nuevo Registro Médico</span>
            </button>
          </div>
        )}
      </header>

      {/* banner de feedback inline */}
      {mensaje.texto && (
        <div
          role={mensaje.esError ? "alert" : "status"}
          className={`border p-3.5 flex items-center justify-between text-xs font-semibold animate-fade-in ${
            mensaje.esError
              ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
              : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full inline-block ${
                mensaje.esError
                  ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]"
                  : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
              }`}
            ></span>
            <span>{mensaje.texto}</span>
          </div>
          <button
            type="button"
            onClick={medico.cerrarMensaje}
            className={`${
              mensaje.esError ? "text-rose-400 hover:text-rose-200" : "text-emerald-500 hover:text-emerald-300"
            } text-[10px] uppercase font-bold tracking-widest cursor-pointer`}
          >
            Cerrar
          </button>
        </div>
      )}

      {/* tarjetas de estado cuantitativo del departamento medico */}
      <section
        aria-labelledby="metricas-medicas"
        className="animate-fade-in-up stagger-2 grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <h2 id="metricas-medicas" className="sr-only">
          Métricas cuantitativas del centro médico
        </h2>
        <Metrica
          titulo="Bajas Activas"
          valor={contador(metricas.bajasActivas)}
          detalle="En tratamiento o reposo"
          color="text-red-400"
        />
        <Metrica
          titulo="En Reintegro Deportivo"
          valor={contador(metricas.enReintegro)}
          detalle="Trabajos físicos con balón"
          color="text-amber-400"
        />
        <Metrica
          titulo="Altas Médicas Concedidas"
          valor={contador(metricas.altasMedicas)}
          detalle="Habilitados para competir"
          color="text-emerald-400"
        />
      </section>

      {/* barra de control: buscador y filtros */}
      <FiltrosMedico {...filtros} />

      {/* lista de fichas clinicas */}
      {cargando ? (
        <CargandoBloques cantidad={4} alto="h-64" columnas="grid-cols-1 md:grid-cols-2" etiqueta="Cargando fichas médicas" />
      ) : error ? (
        <EstadoError error={error} onReintentar={medico.recargar} titulo={medico.tituloError} />
      ) : registrosFiltrados.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {registrosFiltrados.map((ficha) => (
            <FichaMedica
              key={ficha.id}
              ficha={ficha}
              puedeGestionar={medico.puedeGestionar}
              puedeEliminar={medico.puedeEliminar}
              ocupada={medico.procesandoId === ficha.id}
              onDarAlta={medico.darAlta}
              onEditar={medico.abrirEditar}
              onEliminar={medico.eliminarRegistro}
            />
          ))}
        </div>
      ) : (
        <div className="border border-white/10 bg-[#0a0a0a]/50 p-12 text-center space-y-3">
          <p className="text-sm font-bold uppercase tracking-wider text-neutral-400">
            No se encontraron registros médicos para los filtros seleccionados
          </p>
          <p className="text-xs text-neutral-600">
            Prueba ajustando el texto de búsqueda o restableciendo los filtros de categoría y estado.
          </p>
          <button
            type="button"
            onClick={filtros.limpiarFiltros}
            className="text-[10px] uppercase font-bold tracking-widest text-white border border-white/20 px-3 py-1.5 hover:bg-white hover:text-black transition-colors cursor-pointer mt-2"
          >
            Limpiar Filtros
          </button>
        </div>
      )}

      {/* modal con el formulario controlado */}
      {formulario.abierto && (
        <RegistroMedicoForm
          registro={formulario.registro}
          plantel={medico.plantel}
          guardando={formulario.guardando}
          error={formulario.error}
          onGuardar={medico.guardarRegistro}
          onCancelar={medico.cerrarFormulario}
        />
      )}

      {/* pie de pagina */}
      <footer className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-[10px] uppercase tracking-widest text-neutral-600 gap-2">
        <p>AlboMetrics — Plataforma Oficial // Departamento Médico</p>
        <p>Fichas clínicas y seguimiento médico del plantel profesional</p>
      </footer>
    </div>
  );
};

export default CentroMedico;
