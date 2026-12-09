import { Link } from "react-router-dom";
import { ESCUDO_COLO_COLO, resolverEscudoRival } from "../../data/calendarioData";
import { fechaPartido } from "./formato";

const COLOR_RESULTADO = {
  Victoria: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  Empate: "text-neutral-300 bg-white/[0.04] border-white/20",
  Derrota: "text-red-400 bg-red-500/10 border-red-500/30",
};

// estadisticas que solo existen si el cuerpo tecnico las cargo (la fuente externa no las entrega)
const ETIQUETAS_ESTADISTICA = [
  ["posesion", "Posesión", "%"],
  ["precisionPases", "Precisión de pases", "%"],
  ["tirosArco", "Tiros al arco", ""],
  ["tirosRival", "Tiros del rival", ""],
  ["faltas", "Faltas", ""],
  ["tarjetasAmarillas", "Amarillas", ""],
];

// arma los dos lados del marcador segun si colo-colo fue local o visita
const lados = (partido) => {
  const albo = { nombre: "Colo-Colo", sigla: "CC", escudo: ESCUDO_COLO_COLO, goles: partido.golesColoColo };
  const rival = { nombre: partido.rival, sigla: partido.siglaRival, escudo: resolverEscudoRival(partido), goles: partido.golesRival };
  return partido.condicion === "Visita" ? [rival, albo] : [albo, rival];
};

const Equipo = ({ equipo, rol }) => (
  <div className="flex flex-col items-center gap-2 sm:gap-3 min-w-0">
    <div className="w-12 h-12 sm:w-16 sm:h-16 border border-white/10 bg-white/5 flex items-center justify-center p-1.5 sm:p-2">
      {equipo.escudo ? (
        <img src={equipo.escudo} alt="" width="48" height="48" loading="lazy" decoding="async" className="w-8 h-8 sm:w-12 sm:h-12 object-contain" />
      ) : (
        <span className="text-sm font-black text-neutral-300">{equipo.sigla || "?"}</span>
      )}
    </div>
    <div className="min-w-0 max-w-full">
      <h3 className="text-xs sm:text-base font-black uppercase tracking-wider text-white truncate">{equipo.nombre}</h3>
      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-neutral-500">{rol}</span>
    </div>
  </div>
);

const Encabezado = ({ partido }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] uppercase tracking-widest text-neutral-400 gap-1 border-b border-white/5 pb-4">
    <span className="font-bold text-white">{[partido.torneo, partido.jornada].filter(Boolean).join(" — ")}</span>
    <span>{fechaPartido(partido.fecha)}{partido.hora ? ` · ${partido.hora} hrs` : ""}</span>
  </div>
);

export const UltimoPartido = ({ partido }) => {
  const [local, visita] = lados(partido);
  const goles = [...(partido.goleadores || []), ...(partido.goleadoresRival || []).map((gol) => `${gol} (${partido.siglaRival || "rival"})`)];
  const estadisticas = ETIQUETAS_ESTADISTICA.filter(([clave]) => partido.estadisticas?.[clave] != null);

  return (
    <div className="border border-white/10 bg-[#0a0a0a]/80 p-5 sm:p-8 space-y-6">
      <Encabezado partido={partido} />

      <div className="grid grid-cols-3 items-center text-center py-2 gap-2">
        <Equipo equipo={local} rol="Local" />
        <div className="flex flex-col items-center">
          <p className="flex items-center justify-center gap-2 sm:gap-4 font-black text-3xl sm:text-5xl text-white tracking-widest">
            <span>{local.goles ?? "–"}</span>
            <span className="text-neutral-600 text-xl sm:text-2xl font-light">-</span>
            <span>{visita.goles ?? "–"}</span>
          </p>
          {partido.resultado && (
            <span className={`mt-2 text-[9px] sm:text-[10px] uppercase font-bold tracking-widest border px-2.5 py-0.5 ${COLOR_RESULTADO[partido.resultado] || COLOR_RESULTADO.Empate}`}>
              {partido.resultado}
            </span>
          )}
          {partido.estadio && (
            <span className="mt-2 text-[9px] sm:text-[10px] uppercase tracking-wider text-neutral-500 text-center line-clamp-2">{partido.estadio}</span>
          )}
        </div>
        <Equipo equipo={visita} rol="Visita" />
      </div>

      {goles.length > 0 && (
        <div className="border-t border-white/5 pt-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">Goles</p>
          <ul className="flex flex-wrap gap-1.5">
            {goles.map((gol) => (
              <li key={gol} className="text-[11px] font-bold uppercase tracking-wider text-neutral-200 bg-white/[0.03] border border-white/10 px-2.5 py-1.5">
                {gol}
              </li>
            ))}
          </ul>
        </div>
      )}

      {estadisticas.length > 0 && (
        <dl className="border-t border-white/5 pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {estadisticas.map(([clave, etiqueta, unidad]) => (
            <div key={clave}>
              <dt className="text-[9px] font-bold uppercase tracking-widest text-neutral-500">{etiqueta}</dt>
              <dd className="font-mono font-bold text-white text-sm">{partido.estadisticas[clave]}{unidad}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};

export const ProximoPartido = ({ partido }) => {
  const [local, visita] = lados(partido);

  return (
    <div className="border border-white/10 bg-[#0a0a0a]/80 p-5 sm:p-6 space-y-5">
      <Encabezado partido={partido} />
      <div className="grid grid-cols-3 items-center text-center gap-2">
        <Equipo equipo={local} rol="Local" />
        <div className="flex flex-col items-center gap-2">
          <span className="font-black text-2xl text-neutral-500 tracking-widest">VS</span>
          {partido.estado && (
            <span className="text-[9px] uppercase font-bold tracking-widest border border-white/15 text-neutral-300 bg-white/[0.03] px-2 py-0.5">{partido.estado}</span>
          )}
        </div>
        <Equipo equipo={visita} rol="Visita" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4">
        <span className="text-[10px] uppercase tracking-wider text-neutral-500">{[partido.estadio, partido.ciudad].filter(Boolean).join(" · ") || "Estadio por confirmar"}</span>
        <Link to="/calendario" className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-300 hover:text-white border border-white/15 hover:border-white/40 px-3 py-2">
          Ver calendario →
        </Link>
      </div>
    </div>
  );
};
