import {
  NIVELES_RADAR,
  RADAR_CENTRO,
  RADAR_RADIO,
  anguloEje,
  puntoRadar,
  puntosPoligono,
} from "./geometriaRadar";

// proporcion (0 a 1) de una metrica; tolera valores ausentes o fuera de rango
const proporcion = (metrica) => {
  const valor = Number(metrica.valor) / (Number(metrica.max) || 100);
  return Number.isFinite(valor) ? Math.min(1, Math.max(0, valor)) : 0;
};

// radar poligonal svg nativo con las metricas del futbolista (una por eje)
const RadarRendimiento = ({ metricas }) => {
  const totalEjes = metricas.length;

  return (
    <section aria-labelledby="seccion-radar" className="lg:col-span-6 space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <h3
          id="seccion-radar"
          className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2"
        >
          <span className="w-1.5 h-1.5 bg-white inline-block"></span>
          Estadísticas Avanzadas
        </h3>
        <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
          Perfil Poligonal
        </span>
      </div>

      <div className="border border-white/10 bg-[#0a0a0a]/80 p-5 space-y-4 relative overflow-hidden shadow-2xl">
        <div className="w-full max-w-72 aspect-square mx-auto flex items-center justify-center py-2">
          <svg
            viewBox="0 0 320 320"
            className="w-full h-full overflow-visible"
            aria-label="Gráfico radial de estadísticas individuales"
          >
            {/* niveles de referencia */}
            {NIVELES_RADAR.map((nivel) => (
              <polygon
                key={nivel}
                points={puntosPoligono(metricas.map(() => nivel * RADAR_RADIO))}
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="1"
              />
            ))}

            {/* ejes con su etiqueta */}
            {metricas.map((m, i) => {
              const fin = puntoRadar(i, totalEjes, RADAR_RADIO);
              const angulo = anguloEje(i, totalEjes);
              const labelX = RADAR_CENTRO + (RADAR_RADIO + 22) * Math.cos(angulo);
              const labelY = RADAR_CENTRO + (RADAR_RADIO + 18) * Math.sin(angulo);

              return (
                <g key={m.eje}>
                  <line
                    x1={RADAR_CENTRO}
                    y1={RADAR_CENTRO}
                    x2={fin.x}
                    y2={fin.y}
                    stroke="rgba(255, 255, 255, 0.12)"
                    strokeWidth="1"
                  />
                  <text
                    x={labelX}
                    y={labelY}
                    fill="#d4d4d4"
                    fontSize="9.5"
                    fontWeight="700"
                    letterSpacing="0.05em"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="uppercase select-none"
                  >
                    {m.eje}
                  </text>
                </g>
              );
            })}

            {/* poligono del jugador */}
            <polygon
              points={puntosPoligono(metricas.map((m) => proporcion(m) * RADAR_RADIO))}
              fill="rgba(255, 255, 255, 0.14)"
              stroke="#ffffff"
              strokeWidth="1.8"
              className="transition-all duration-500"
            />

            {metricas.map((m, i) => {
              const punto = puntoRadar(i, totalEjes, proporcion(m) * RADAR_RADIO);
              return (
                <circle
                  key={m.eje}
                  cx={punto.x}
                  cy={punto.y}
                  r="3"
                  fill="#ffffff"
                  stroke="#0a0a0a"
                  strokeWidth="1.5"
                />
              );
            })}
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-white/5">
          {metricas.map((item) => (
            <div key={item.eje} className="border border-white/5 bg-white/2 p-2">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-400 font-medium">{item.eje}</span>
                <span className="font-mono font-bold text-white">{item.valor}</span>
              </div>
              <div className="h-1 w-full bg-white/5 mt-1 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${proporcion(item) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RadarRendimiento;
