import { Link } from "react-router-dom";
import { ESCUDO_COLO_COLO, resolverEscudoRival } from "../../data/calendarioData";
import { horaPorConfirmar, siglaRival } from "./partidos";
import InsigniaOficial from "./InsigniaOficial";

// tarjeta destacada de gran tamano: proximo desafio oficial.
// los datos opcionales (jornada, clima, relevancia, ciudad) solo se muestran si existen.
const ProximoEncuentro = ({ partido }) => {
  const escudoRival = resolverEscudoRival(partido);
  const esLocal = partido.condicion === "Local";

  return (
    <section
      aria-labelledby="titulo-proximo-desafio"
      className="border border-white/10 bg-[#0a0a0a]/90 p-6 sm:p-8 lg:p-10 relative overflow-hidden shadow-2xl transition-all duration-300 animate-fade-in-up stagger-1"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-8 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
          <h2
            id="titulo-proximo-desafio"
            className="text-xs sm:text-sm font-black uppercase tracking-[0.25em] text-white"
          >
            Próximo Encuentro Oficial // {partido.torneo}
          </h2>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {partido.externalId && <InsigniaOficial className="py-1" />}
          {partido.jornada && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-3 py-1">
              {partido.jornada}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* enfrentamiento central ampliado con logos oficiales */}
        <div className="lg:col-span-8 flex items-center justify-between sm:justify-around gap-4 bg-white/[0.02] border border-white/5 p-6 sm:p-8">
          {/* colo-colo */}
          <div className="flex flex-col items-center gap-3 text-center flex-1 min-w-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 border border-white/10 bg-white/5 flex items-center justify-center p-3 sm:p-4 shadow-xl">
              <img
                src={ESCUDO_COLO_COLO}
                alt="Colo-Colo"
                width="80"
                height="80"
                decoding="async"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <p className="text-base sm:text-lg md:text-xl font-black uppercase text-white tracking-wider truncate">
                Colo-Colo
              </p>
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mt-0.5 block">
                {esLocal ? "Local" : "Visitante"}
              </span>
            </div>
          </div>

          {/* vs y horario principal */}
          <div className="text-center px-4 shrink-0">
            <span className="text-xs sm:text-sm font-black text-neutral-500 uppercase tracking-widest block mb-1">
              VS
            </span>
            {horaPorConfirmar(partido) ? (
              <span className="text-xs sm:text-sm md:text-base font-black text-amber-300 uppercase tracking-widest block my-3">
                Horario por confirmar
              </span>
            ) : (
              <span className="text-2xl sm:text-3xl md:text-5xl font-black text-white block tracking-wider font-mono my-2">
                {partido.hora} HRS
              </span>
            )}
            <span className="inline-block text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 font-mono tracking-wider">
              {partido.fecha || "Fecha por confirmar"}
            </span>
          </div>

          {/* club rival: escudo oficial o, si no hay, su sigla */}
          <div className="flex flex-col items-center gap-3 text-center flex-1 min-w-0">
            <div
              style={partido.rivalEscudoColor ? { borderColor: partido.rivalEscudoColor } : undefined}
              className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 border border-white/10 bg-white/5 flex items-center justify-center p-3 sm:p-4 shadow-xl"
            >
              {escudoRival ? (
                <img
                  src={escudoRival}
                  alt={partido.rival}
                  width="80"
                  height="80"
                  decoding="async"
                  className="w-full h-full object-contain drop-shadow"
                />
              ) : (
                <span className="text-2xl sm:text-3xl font-black text-white">{siglaRival(partido)}</span>
              )}
            </div>
            <div>
              <p className="text-base sm:text-lg md:text-xl font-black uppercase text-white tracking-wider truncate">
                {partido.rival}
              </p>
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mt-0.5 block">
                {esLocal ? "Visitante" : "Local"}
              </span>
            </div>
          </div>
        </div>

        {/* informacion tecnica del estadio, arbitro y acceso tactico */}
        <div className="lg:col-span-4 space-y-4 text-xs">
          <div className="space-y-1.5 border-b border-white/5 pb-3">
            <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider block">
              Estadio y Ubicación
            </span>
            <p className="font-bold text-white text-sm sm:text-base">{partido.estadio || "Por confirmar"}</p>
            {partido.ciudad && <p className="text-neutral-400 text-xs">{partido.ciudad}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Árbitro</span>
              <span className="text-neutral-200 font-bold">{partido.arbitro || "Por confirmar"}</span>
            </div>
            {partido.clima && (
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-500 block">Pronóstico</span>
                <span className="text-neutral-200 font-bold">{partido.clima}</span>
              </div>
            )}
          </div>

          {partido.relevancia && (
            <p className="text-xs text-neutral-400 italic pt-2 border-t border-white/5 leading-relaxed">
              {partido.relevancia}
            </p>
          )}

          <div className="pt-3">
            <Link
              to="/formaciones"
              className="w-full block text-center text-xs font-black uppercase tracking-wider text-black bg-white hover:bg-neutral-200 px-4 py-2.5 transition-colors cursor-pointer"
            >
              Configurar Pizarra Táctica →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProximoEncuentro;
