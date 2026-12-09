import { TIPOS_LESION, ESTADOS_CLINICOS } from "./constantes";

const TIPOS_FILTRO = ["Todos", ...TIPOS_LESION];
const ESTADOS_FILTRO = ["Todos", ...ESTADOS_CLINICOS];

// grupo de botones de filtro (tipo de lesion o estado clinico)
const GrupoFiltro = ({ titulo, opciones, seleccionado, onSeleccionar }) => (
  <div className="flex items-center gap-1.5 flex-wrap">
    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mr-1">{titulo}:</span>
    {opciones.map((opcion) => (
      <button
        key={opcion}
        type="button"
        aria-pressed={seleccionado === opcion}
        onClick={() => onSeleccionar(opcion)}
        className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors duration-200 cursor-pointer ${
          seleccionado === opcion
            ? "bg-white text-black"
            : "text-neutral-400 hover:text-white bg-white/5 border border-white/10"
        }`}
      >
        {opcion}
      </button>
    ))}
  </div>
);

// barra de control del centro medico: buscador de texto y filtros por tipo y estado
const FiltrosMedico = ({ busqueda, setBusqueda, tipoFiltro, setTipoFiltro, estadoFiltro, setEstadoFiltro }) => (
  <div className="animate-fade-in-up stagger-3 border border-white/10 bg-[#0a0a0a]/80 backdrop-blur-sm p-4 space-y-4">
    <div className="relative">
      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por futbolista, diagnóstico clínico o médico tratante..."
        className="w-full bg-white/2 border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/30 transition-colors"
      />
      {busqueda && (
        <button
          type="button"
          aria-label="Limpiar búsqueda"
          onClick={() => setBusqueda("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white text-xs font-bold cursor-pointer"
        >
          ✕
        </button>
      )}
    </div>

    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pt-2 border-t border-white/5">
      <GrupoFiltro titulo="Tipo" opciones={TIPOS_FILTRO} seleccionado={tipoFiltro} onSeleccionar={setTipoFiltro} />
      <GrupoFiltro
        titulo="Estado"
        opciones={ESTADOS_FILTRO}
        seleccionado={estadoFiltro}
        onSeleccionar={setEstadoFiltro}
      />
    </div>
  </div>
);

export default FiltrosMedico;
