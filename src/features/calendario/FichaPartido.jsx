import { fechaLegible, horaPorConfirmar, textoMarcador } from "./partidos";

const TITULO = "text-xs font-black uppercase tracking-widest text-white border-b border-white/10 pb-1.5";
const ETIQUETA_DATO = "text-[10px] font-bold uppercase tracking-wider text-neutral-500 block";

const tiene = (valor) => valor !== null && valor !== undefined && valor !== "";

// texto de goleadores: la lista si existe, "sin goles" solo cuando el marcador lo confirma,
// y null cuando el equipo anoto pero no hay detalle (asi no se muestra un dato falso)
function textoGoleadores(lista, goles, textoSinGoles) {
  if (lista?.length) return lista.join(", ");
  return goles === 0 ? textoSinGoles : null;
}

// fila simple de la comparativa: valor propio, nombre del dato y valor del rival
const FilaEstadistica = ({ propio, nombre, rival = "-", conBorde = true }) => (
  <div className={`flex justify-between items-center py-1 ${conBorde ? "border-b border-white/5" : ""}`}>
    <span className="font-bold text-white">{propio}</span>
    <span className="text-neutral-400 text-[10px] uppercase font-bold tracking-wider">{nombre}</span>
    <span className="font-bold text-neutral-400">{rival}</span>
  </div>
);

// ficha basica para partidos que solo traen el resultado (ej. sincronizados desde la fuente oficial)
const FichaBasica = ({ partido }) => {
  const marcador = textoMarcador(partido);
  const esLocal = partido.condicion === "Local";
  const local = esLocal ? "Colo-Colo" : partido.rival;
  const visita = esLocal ? partido.rival : "Colo-Colo";

  return (
    <div className="space-y-3">
      <h3 className={TITULO}>Ficha del Encuentro</h3>

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="col-span-2 lg:col-span-1">
          <dt className={ETIQUETA_DATO}>Marcador Final</dt>
          <dd className="text-white font-black uppercase tracking-wide mt-0.5">
            {marcador ? `${local} ${marcador} ${visita}` : "Sin marcador registrado"}
          </dd>
          {partido.resultado && <dd className="text-neutral-400 mt-0.5">{partido.resultado}</dd>}
        </div>
        <div>
          <dt className={ETIQUETA_DATO}>Torneo</dt>
          <dd className="text-neutral-200 font-bold mt-0.5">{partido.torneo}</dd>
          {partido.jornada && <dd className="text-neutral-400 mt-0.5">{partido.jornada}</dd>}
        </div>
        <div>
          <dt className={ETIQUETA_DATO}>Estadio</dt>
          <dd className="text-neutral-200 font-bold mt-0.5">{partido.estadio || "Por confirmar"}</dd>
          {partido.ciudad && <dd className="text-neutral-400 mt-0.5">{partido.ciudad}</dd>}
        </div>
        <div>
          <dt className={ETIQUETA_DATO}>Fecha</dt>
          <dd className="text-neutral-200 font-bold mt-0.5 uppercase">{fechaLegible(partido.fecha)}</dd>
          {!horaPorConfirmar(partido) && <dd className="text-neutral-400 mt-0.5 font-mono">{partido.hora} hrs</dd>}
        </div>
      </dl>

      <p className="text-[10px] text-neutral-500 uppercase tracking-wider">
        Este partido aún no tiene resumen ni estadísticas detalladas.
      </p>
    </div>
  );
};

// panel desplegable con la ficha tecnica de un partido finalizado.
// cada bloque aparece solo si el partido trae ese dato.
const FichaPartido = ({ partido }) => {
  const estadisticas = partido.estadisticas || {};
  const hayPosesion = typeof estadisticas.posesion === "number";
  const hayEstadisticas =
    hayPosesion || tiene(estadisticas.tirosArco) || tiene(estadisticas.precisionPases) || tiene(estadisticas.faltas);
  const hayIncidencias =
    Boolean(partido.goleadores?.length) || Boolean(partido.goleadoresRival?.length) || tiene(partido.resumen);

  const golesPropios = textoGoleadores(partido.goleadores, partido.golesColoColo, "Sin goles registrados");
  const golesDelRival = textoGoleadores(partido.goleadoresRival, partido.golesRival, "Sin goles");

  return (
    <div className="border-t border-white/10 p-5 bg-black/40 space-y-4 animate-fade-in">
      {!hayIncidencias && !hayEstadisticas ? (
        <FichaBasica partido={partido} />
      ) : (
        <div className={`grid grid-cols-1 gap-6 ${hayIncidencias && hayEstadisticas ? "md:grid-cols-2" : ""}`}>
          {/* goleadores y cronica */}
          {hayIncidencias && (
            <div className="space-y-3">
              <h3 className={TITULO}>Incidencias y Goleadores</h3>

              {(golesPropios || golesDelRival) && (
                <div className="space-y-1.5 text-xs">
                  {golesPropios && (
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] font-bold text-neutral-400 uppercase w-20 shrink-0">Colo-Colo:</span>
                      <span className="text-white font-medium">{golesPropios}</span>
                    </div>
                  )}
                  {golesDelRival && (
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] font-bold text-neutral-400 uppercase w-20 shrink-0">
                        {partido.rival}:
                      </span>
                      <span className="text-neutral-400 font-medium">{golesDelRival}</span>
                    </div>
                  )}
                </div>
              )}

              {tiene(partido.resumen) && (
                <div className="pt-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                    Resumen Técnico del Encuentro
                  </h4>
                  <p className="text-xs text-neutral-300 leading-relaxed italic border-l-2 border-neutral-700 pl-3">
                    {partido.resumen}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* estadisticas comparativas */}
          {hayEstadisticas && (
            <div className="space-y-3">
              <h3 className={TITULO}>Estadísticas del Partido</h3>

              <div className="space-y-2.5 text-xs">
                {hayPosesion && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-white">{estadisticas.posesion}%</span>
                      <span className="text-neutral-400 uppercase text-[9px] tracking-wider">Posesión</span>
                      <span className="text-neutral-400">{100 - estadisticas.posesion}%</span>
                    </div>
                    <div className="w-full bg-neutral-800 h-1.5 flex overflow-hidden">
                      <div style={{ width: `${estadisticas.posesion}%` }} className="bg-white"></div>
                      <div style={{ width: `${100 - estadisticas.posesion}%` }} className="bg-neutral-600"></div>
                    </div>
                  </div>
                )}

                {tiene(estadisticas.tirosArco) && (
                  <FilaEstadistica
                    propio={estadisticas.tirosArco}
                    nombre="Tiros al Arco"
                    rival={tiene(estadisticas.tirosRival) ? estadisticas.tirosRival : "-"}
                  />
                )}

                {tiene(estadisticas.precisionPases) && (
                  <FilaEstadistica propio={`${estadisticas.precisionPases}%`} nombre="Precisión de Pases" />
                )}

                {tiene(estadisticas.faltas) && (
                  <FilaEstadistica
                    propio={
                      tiene(estadisticas.tarjetasAmarillas)
                        ? `${estadisticas.faltas} (A:${estadisticas.tarjetasAmarillas})`
                        : estadisticas.faltas
                    }
                    nombre="Faltas / Tarjetas"
                    conBorde={false}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FichaPartido;
