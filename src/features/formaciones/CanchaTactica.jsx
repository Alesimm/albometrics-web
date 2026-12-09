import { useState } from "react";
import { esCompatible, tieneMedia, TRAZO_CAMISETA } from "./tactica";

// lineas de cal del campo con proporciones 4:5
const LineasDeCal = () => (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none opacity-90 stroke-white"
    fill="none"
    strokeWidth="1.8"
    viewBox="0 0 360 450"
    preserveAspectRatio="none"
  >
    {/* perimetro exterior del campo */}
    <rect x="18" y="18" width="324" height="414" rx="4" />
    {/* linea divisoria, circulo y punto central */}
    <line x1="18" y1="225" x2="342" y2="225" />
    <circle cx="180" cy="225" r="46" />
    <circle cx="180" cy="225" r="2.5" fill="white" />

    {/* area grande, area chica, arco y punto de penal superiores (ataque) */}
    <rect x="85" y="18" width="190" height="70" />
    <rect x="125" y="18" width="110" height="24" />
    <path d="M 148 88 A 32 32 0 0 0 212 88" />
    <circle cx="180" cy="58" r="2.5" fill="white" />

    {/* area grande, area chica, arco y punto de penal inferiores (defensa / portero) */}
    <rect x="85" y="362" width="190" height="70" />
    <rect x="125" y="408" width="110" height="24" />
    <path d="M 148 362 A 32 32 0 0 1 212 362" />
    <circle cx="180" cy="392" r="2.5" fill="white" />

    {/* arcos de esquina */}
    <path d="M 18 34 A 16 16 0 0 0 34 18" />
    <path d="M 326 18 A 16 16 0 0 0 342 34" />
    <path d="M 18 416 A 16 16 0 0 1 34 432" />
    <path d="M 326 432 A 16 16 0 0 1 342 416" />
  </svg>
);

// campo de juego con las fichas de los titulares.
// un toque selecciona (o completa la sustitucion si ya hay un suplente elegido); en escritorio tambien recibe arrastres.
const CanchaTactica = ({
  posiciones,
  titularSeleccionadoId,
  suplenteElegido,
  suplenteArrastrado,
  ajustandoSlider,
  onTocarTitular,
  onSoltar,
}) => {
  // titular sobre el que pasa un suplente arrastrado
  const [destinoHoverId, setDestinoHoverId] = useState(null);

  return (
    <div
      className="relative w-full aspect-[4/5] max-h-[560px] rounded-xl border border-white/20 bg-gradient-to-b from-[#080a0e] via-[#050608] to-[#040507] overflow-hidden select-none shadow-[0_0_35px_rgba(0,0,0,0.95)]"
      aria-label="Cancha táctica con posiciones de jugadores"
    >
      {/* franjas sutiles de corte de cesped para dar profundidad */}
      <div className="absolute inset-0 pointer-events-none flex flex-col opacity-20">
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`flex-1 ${i % 2 === 0 ? "bg-white/[0.02]" : "bg-transparent"}`} />
        ))}
      </div>

      <LineasDeCal />

      {posiciones.map((jugador, index) => {
        const estaSeleccionado = titularSeleccionadoId === jugador.id;
        const esDestinoHover = destinoHoverId === jugador.id;
        const compatibleConArrastrado = suplenteArrastrado && esCompatible(suplenteArrastrado, jugador);
        // con un suplente elegido por toque se marcan los titulares que puede reemplazar
        const esDestinoPosible = Boolean(suplenteElegido) && esCompatible(suplenteElegido, jugador);
        const fueraDeDemarcacion = Boolean(suplenteElegido) && !esDestinoPosible;

        return (
          <div
            key={`slot-tactico-${index}`}
            role="button"
            tabIndex={0}
            aria-pressed={estaSeleccionado}
            style={{
              left: `${jugador.xCalc}%`,
              top: `${jugador.yCalc}%`,
              transform: "translate(-50%, -50%)",
              // directo al mover sliders, coreografia fluida al cambiar esquema
              transition: ajustandoSlider
                ? "left 0.05s ease-out, top 0.05s ease-out"
                : "left 0.55s cubic-bezier(0.22, 1, 0.36, 1), top 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
              willChange: "left, top",
            }}
            className={`absolute z-10 flex flex-col items-center group cursor-pointer select-none touch-manipulation focus:outline-none ${
              esDestinoHover ? (compatibleConArrastrado ? "scale-[1.22] z-30" : "scale-105 opacity-80") : ""
            } ${fueraDeDemarcacion ? "opacity-40" : ""}`}
            onClick={() => onTocarTitular(jugador)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onTocarTitular(jugador);
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDestinoHoverId(jugador.id);
              e.dataTransfer.dropEffect = "move";
            }}
            onDragLeave={() => setDestinoHoverId(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDestinoHoverId(null);
              onSoltar(jugador);
            }}
          >
            {/* sensor invisible ampliado: facilita el toque y el drop sin mover el centro exacto */}
            <span className="absolute -inset-3 -z-10 rounded-lg pointer-events-auto" aria-hidden="true" />

            {/* rol tactico encima de la camiseta */}
            {jugador.rol && (
              <span className="text-[8px] font-bold uppercase tracking-wider text-neutral-300 bg-black/90 px-1.5 py-0.5 rounded-xs border border-white/15 mb-0.5 leading-none shadow-sm backdrop-blur-sm">
                {jugador.rol}
              </span>
            )}

            {/* silueta de camiseta centrada */}
            <div
              className={`relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center transition-all duration-300 ${
                estaSeleccionado
                  ? "scale-110 drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]"
                  : (esDestinoHover && compatibleConArrastrado) || esDestinoPosible
                  ? "scale-115 drop-shadow-[0_0_15px_rgba(16,185,129,0.7)]"
                  : esDestinoHover && !compatibleConArrastrado
                  ? "scale-110 drop-shadow-[0_0_15px_rgba(239,68,68,0.7)]"
                  : "group-hover:scale-105 group-focus-visible:scale-105"
              }`}
            >
              {/* fondo opaco para que las lineas de la cancha no se trasluzcan por la silueta */}
              <span className="absolute inset-1 rounded-full bg-[#050505] -z-10" />

              {estaSeleccionado && (
                <span className="absolute -inset-1.5 rounded-full border border-white/40 bg-white/10 pointer-events-none animate-pulse" />
              )}
              <svg
                viewBox="0 0 64 64"
                className={`w-full h-full drop-shadow-lg transition-colors duration-300 ${
                  estaSeleccionado
                    ? "fill-white text-black"
                    : esDestinoHover && compatibleConArrastrado
                    ? "fill-emerald-500 text-white"
                    : esDestinoHover && !compatibleConArrastrado
                    ? "fill-rose-600 text-white"
                    : "fill-[#050505] text-white"
                }`}
                stroke="currentColor"
                strokeWidth="2.8"
                aria-hidden="true"
              >
                <path d={TRAZO_CAMISETA} />
              </svg>
              <span
                className={`absolute font-mono font-extrabold text-[11px] leading-none mt-1 select-none ${
                  estaSeleccionado ? "text-black" : "text-white"
                }`}
              >
                {jugador.dorsal}
              </span>
            </div>

            {/* pastilla oscura con nombre y calificacion */}
            <div
              className={`mt-1 px-2 py-0.5 rounded-xs text-[9px] sm:text-[10px] font-bold tracking-tight text-center leading-tight whitespace-nowrap transition-all duration-300 border backdrop-blur-md shadow-md ${
                estaSeleccionado
                  ? "bg-white text-black border-white font-extrabold"
                  : "bg-[#050505]/95 text-neutral-200 border-white/20 group-hover:border-white/50 group-hover:text-white group-focus-visible:border-white group-focus-visible:text-white"
              }`}
            >
              <span>{jugador.nombre}</span>
              {tieneMedia(jugador) && (
                <span className={`font-semibold ml-1 ${estaSeleccionado ? "text-neutral-700" : "text-neutral-400"}`}>
                  {jugador.media}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CanchaTactica;
