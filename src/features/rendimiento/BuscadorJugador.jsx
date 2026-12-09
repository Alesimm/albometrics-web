import { useState, useRef, useEffect } from "react";

// buscador de futbolistas con catalogo desplegable (iconos vectoriales svg limpios)
const BuscadorJugador = ({ busqueda, onBuscar, jugadores, jugadorActivoId, onSeleccionar }) => {
  const [menuAbierto, setMenuAbierto] = useState(false);

  // referencia al contenedor del buscador para detectar clics externos
  const buscadorRef = useRef(null);

  // cerrar el catalogo con escape o al hacer clic fuera del buscador
  useEffect(() => {
    if (!menuAbierto) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuAbierto(false);
    };
    const handleMouseDown = (e) => {
      if (buscadorRef.current && !buscadorRef.current.contains(e.target)) {
        setMenuAbierto(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [menuAbierto]);

  const handleSeleccionar = (id) => {
    setMenuAbierto(false);
    onSeleccionar(id);
  };

  return (
    <div ref={buscadorRef} className="animate-fade-in-up stagger-2 relative z-30">
      <div className="relative flex items-center">
        <span className="absolute left-3.5 text-neutral-500 pointer-events-none flex items-center">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
            />
          </svg>
        </span>
        <input
          id="buscador-jugador-rendimiento"
          type="text"
          value={busqueda}
          onChange={(e) => {
            onBuscar(e.target.value);
            setMenuAbierto(true);
          }}
          onFocus={() => setMenuAbierto(true)}
          placeholder="Buscar futbolista por nombre, dorsal o posición (ej: Arturo Vidal, Brayan Cortés, E. Pavez...)"
          className="w-full bg-[#0a0a0a] border border-white/15 pl-10 pr-36 py-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/40 transition-colors"
        />
        <div className="absolute right-2 flex items-center gap-1.5">
          {busqueda && (
            <button
              type="button"
              onClick={() => onBuscar("")}
              className="px-2 py-1 text-xs text-neutral-400 hover:text-white cursor-pointer flex items-center gap-1"
              title="Limpiar búsqueda"
            >
              ✕
            </button>
          )}
          <button
            type="button"
            onClick={() => setMenuAbierto(!menuAbierto)}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/15 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border border-white/15 cursor-pointer transition-colors"
          >
            <span>Catálogo</span>
            <svg
              className={`w-3 h-3 transition-transform duration-200 ${
                menuAbierto ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* catalogo desplegable profesional */}
      {menuAbierto && (
        <div className="absolute z-30 left-0 right-0 top-full mt-1.5 max-h-72 overflow-y-auto bg-[#0a0a0a] border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.9)] p-2 space-y-1">
          <div className="px-2 py-1 text-[9px] uppercase font-bold tracking-widest text-neutral-500 border-b border-white/5 flex justify-between">
            <span>Plantel Profesional Colo-Colo</span>
            <span>{jugadores.length} disponibles</span>
          </div>
          {jugadores.length === 0 ? (
            <div className="p-3 text-center text-xs text-neutral-500">
              {busqueda.trim()
                ? `No se encontraron futbolistas con el término "${busqueda}".`
                : "El plantel aún no tiene futbolistas registrados."}
            </div>
          ) : (
            jugadores.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => handleSeleccionar(j.id)}
                className={`w-full text-left p-2.5 flex items-center justify-between text-xs border transition-colors cursor-pointer ${
                  j.id === jugadorActivoId
                    ? "bg-white/10 border-white/40 text-white"
                    : "bg-transparent border-transparent hover:bg-white/5 text-neutral-300 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 bg-white/5 border border-white/10 flex items-center justify-center font-mono font-bold text-[11px] text-white">
                    #{j.dorsal}
                  </span>
                  <div>
                    <span className="font-bold block uppercase tracking-wide">
                      {j.nombre}
                    </span>
                    <span className="text-[10px] text-neutral-500">
                      {[j.posicion, j.edad ? `${j.edad} años` : null, j.rol]
                        .filter(Boolean)
                        .join(" • ")}
                    </span>
                  </div>
                </div>
                {j.posicion && (
                  <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-white/15 text-neutral-300 bg-white/[0.03]">
                    {j.posicion}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default BuscadorJugador;
