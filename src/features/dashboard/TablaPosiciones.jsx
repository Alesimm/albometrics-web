// tabla oficial del campeonato; la fila de colo-colo va resaltada

const COLUMNAS = [
  ["pj", "PJ", "Partidos jugados", ""],
  ["pg", "G", "Ganados", "hidden sm:table-cell"],
  ["pe", "E", "Empatados", "hidden sm:table-cell"],
  ["pp", "P", "Perdidos", "hidden sm:table-cell"],
  ["gf", "GF", "Goles a favor", "hidden md:table-cell"],
  ["gc", "GC", "Goles en contra", "hidden md:table-cell"],
  ["dif", "DIF", "Diferencia de gol", ""],
];

const TablaPosiciones = ({ tabla }) => (
  <div className="border border-white/10 bg-[#0a0a0a]/80 overflow-x-auto">
    <table className="w-full text-xs">
      <caption className="sr-only">Tabla de posiciones del Campeonato Nacional</caption>
      <thead>
        <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-neutral-500">
          <th scope="col" className="text-left font-bold px-3 py-2.5 w-10">#</th>
          <th scope="col" className="text-left font-bold px-2 py-2.5">Equipo</th>
          {COLUMNAS.map(([clave, corta, larga, visible]) => (
            <th key={clave} scope="col" className={`font-bold px-2 py-2.5 text-center ${visible}`}>
              <abbr title={larga} className="no-underline">{corta}</abbr>
            </th>
          ))}
          <th scope="col" className="font-bold px-3 py-2.5 text-center text-white">PTS</th>
        </tr>
      </thead>
      <tbody>
        {tabla.map((fila) => (
          <tr
            key={`${fila.posicion}-${fila.equipo}`}
            aria-current={fila.esColoColo ? "true" : undefined}
            className={`border-b border-white/5 last:border-0 ${fila.esColoColo ? "bg-white/[0.07] text-white" : "text-neutral-300"}`}
          >
            <td className="px-3 py-2 font-mono font-bold text-neutral-400">{fila.posicion}</td>
            <th scope="row" className="px-2 py-2 text-left font-bold">
              <span className="flex items-center gap-2.5 min-w-0">
                {fila.escudo ? (
                  <img src={fila.escudo} alt="" width="20" height="20" loading="lazy" decoding="async" className="w-5 h-5 object-contain shrink-0" />
                ) : (
                  <span className="w-5 h-5 shrink-0" aria-hidden="true"></span>
                )}
                <span className={`truncate uppercase tracking-wide ${fila.esColoColo ? "font-black" : ""}`}>{fila.equipo}</span>
              </span>
            </th>
            {COLUMNAS.map(([clave, , , visible]) => (
              <td key={clave} className={`px-2 py-2 text-center font-mono ${visible}`}>
                {clave === "dif" && fila.dif > 0 ? `+${fila.dif}` : fila[clave]}
              </td>
            ))}
            <td className="px-3 py-2 text-center font-mono font-black text-white">{fila.puntos}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default TablaPosiciones;
