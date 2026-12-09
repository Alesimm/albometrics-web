// cuatro indicadores de la campaña, calculados desde la fila de colo-colo en la tabla oficial

const ResumenCampania = ({ tabla }) => {
  const fila = tabla.find((equipo) => equipo.esColoColo);
  if (!fila) return null;

  const rendimiento = fila.pj > 0 ? Math.round((fila.puntos / (fila.pj * 3)) * 100) : 0;
  const tarjetas = [
    { etiqueta: "Posición", valor: `${fila.posicion}°`, detalle: `Entre ${tabla.length} equipos` },
    { etiqueta: "Puntos", valor: fila.puntos, detalle: `En ${fila.pj} partidos jugados` },
    { etiqueta: "Goles a favor / en contra", valor: `${fila.gf} / ${fila.gc}`, detalle: `Diferencia de gol ${fila.dif > 0 ? "+" : ""}${fila.dif}` },
    { etiqueta: "Rendimiento", valor: `${rendimiento}%`, detalle: `${fila.pg} G · ${fila.pe} E · ${fila.pp} P` },
  ];

  return (
    <dl className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
      {tarjetas.map((tarjeta, i) => (
        <div
          key={tarjeta.etiqueta}
          className={`border border-white/10 bg-[#0a0a0a]/80 p-4 sm:p-5 hover:border-white/30 transition-colors duration-200 flex flex-col justify-between gap-3 animate-fade-in-up stagger-${i + 1}`}
        >
          <dt className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 leading-tight">{tarjeta.etiqueta}</dt>
          <dd>
            <p className="text-2xl sm:text-3xl font-black text-white tracking-wider leading-none mb-2">{tarjeta.valor}</p>
            <p className="text-[11px] text-neutral-500 font-medium tracking-wide">{tarjeta.detalle}</p>
          </dd>
        </div>
      ))}
    </dl>
  );
};

export default ResumenCampania;
