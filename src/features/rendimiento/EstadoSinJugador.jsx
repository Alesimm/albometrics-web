import { NIVELES_RADAR, RADAR_CENTRO, RADAR_RADIO, puntoRadar, puntosPoligono } from "./geometriaRadar";

const EJES_ESQUEMA = ["Físico", "Pase", "Remate", "Defensa", "Regate", "Táctica"];

// apellido para el acceso rapido (ultima palabra del nombre)
const apellido = (nombre) => String(nombre || "").trim().split(" ").pop();

// estado inicial de la pantalla: invita a elegir un futbolista y muestra la estructura vacia (estatica, sin parpadeos)
const EstadoSinJugador = ({ plantel, onSeleccionar }) => (
  <div className="space-y-8 animate-fade-in">
    {/* banner informativo de asignacion estructurado y limpio */}
    <div className="border border-white/15 bg-[#0a0a0a] p-8 sm:p-10 text-center space-y-4 shadow-xl">
      <div className="w-14 h-14 mx-auto rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-neutral-300">
        <svg
          viewBox="0 0 24 24"
          className="w-7 h-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
        </svg>
      </div>
      <div className="max-w-md mx-auto space-y-2">
        <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-white">
          Ningún Futbolista Seleccionado
        </h3>
        <p className="text-xs text-neutral-400 leading-relaxed font-normal">
          Selecciona a un futbolista del plantel para visualizar su polígono de rendimiento, evolución en los últimos cotejos y registrar directrices tácticas.
        </p>
      </div>

      {/* accesos rapidos con un solo clic */}
      {plantel.length > 0 ? (
        <div className="pt-2 flex items-center justify-center gap-2 flex-wrap text-xs">
          <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-500">
            Acceso rápido:
          </span>
          {plantel.slice(0, 4).map((j) => (
            <button
              key={j.id}
              type="button"
              onClick={() => onSeleccionar(j.id)}
              className="px-2.5 py-1 text-[11px] font-bold text-neutral-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
            >
              #{j.dorsal} {apellido(j.nombre)}
            </button>
          ))}
        </div>
      ) : (
        <p className="pt-2 text-[10px] uppercase font-bold tracking-widest text-neutral-500">
          El plantel aún no tiene futbolistas registrados
        </p>
      )}
    </div>

    {/* estructura estatica y minimalista (sin animate-pulse para evitar lag) */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* columna izquierda: esquema estatico del radar poligonal */}
      <div className="lg:col-span-6 border border-white/10 bg-[#0a0a0a] p-6 space-y-5 shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <span className="text-xs font-black uppercase tracking-wider text-neutral-400 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-neutral-600 inline-block"></span>
            Radar Poligonal Multieje
          </span>
          <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-500">
            6 Dimensiones
          </span>
        </div>

        {/* dibujo estatico del radar en telaraña tenue */}
        <div className="w-full max-w-[280px] sm:max-w-[320px] aspect-square mx-auto flex items-center justify-center relative">
          <svg
            viewBox="0 0 320 320"
            className="w-full h-full stroke-white/15"
            fill="none"
            strokeWidth="1.2"
          >
            {/* poligonos concentricos estaticos */}
            {NIVELES_RADAR.map((escala) => (
              <polygon
                key={escala}
                points={puntosPoligono(EJES_ESQUEMA.map(() => RADAR_RADIO * escala))}
                className="stroke-white/10"
                strokeDasharray={escala === 1.0 ? "none" : "2,3"}
              />
            ))}
            {/* ejes radiales */}
            {EJES_ESQUEMA.map((nombre, idx) => {
              const fin = puntoRadar(idx, EJES_ESQUEMA.length, RADAR_RADIO);
              return (
                <line
                  key={nombre}
                  x1={RADAR_CENTRO}
                  y1={RADAR_CENTRO}
                  x2={fin.x.toFixed(1)}
                  y2={fin.y.toFixed(1)}
                  className="stroke-white/10"
                />
              );
            })}
            <circle cx={RADAR_CENTRO} cy={RADAR_CENTRO} r="3" fill="rgba(255,255,255,0.2)" />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center pointer-events-none">
            <span className="text-[10px] uppercase font-extrabold tracking-widest text-neutral-400 bg-black/80 px-2.5 py-1 border border-white/10 rounded-sm">
              Esperando futbolista
            </span>
          </div>
        </div>

        {/* placeholders estaticos de las 6 metricas */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
          {EJES_ESQUEMA.map((nombre) => (
            <div
              key={nombre}
              className="border border-white/10 bg-white/[0.02] p-2.5 flex items-center justify-between"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                {nombre}
              </span>
              <span className="text-xs font-mono font-bold text-neutral-600">
                --
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* columna derecha: partidos recientes estaticos */}
      <div className="lg:col-span-6 border border-white/10 bg-[#0a0a0a] p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <span className="text-xs font-black uppercase tracking-wider text-neutral-400 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-neutral-600 inline-block"></span>
            Registro de Partidos Recientes
          </span>
          <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-500">
            Últimos 5 encuentros
          </span>
        </div>

        <div className="space-y-2.5">
          {[1, 2, 3, 4, 5].map((num) => (
            <div
              key={num}
              className="border border-white/10 bg-white/[0.02] p-3.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 border border-white/10 bg-white/[0.04] text-neutral-500 font-mono text-[10px] font-bold flex items-center justify-center">
                  F{num}
                </span>
                <div>
                  <div className="h-3 w-28 bg-white/10 mb-1 rounded-xs"></div>
                  <div className="h-2 w-20 bg-white/5 rounded-xs"></div>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono font-bold text-neutral-600 border border-white/5 px-2 py-0.5 bg-white/[0.02]">
                  -- min
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default EstadoSinJugador;
