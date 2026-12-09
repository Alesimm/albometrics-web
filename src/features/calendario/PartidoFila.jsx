import { ESCUDO_COLO_COLO, resolverEscudoRival } from "../../data/calendarioData";
import { fechaCorta, horaPorConfirmar, siglaRival, textoMarcador } from "./partidos";
import InsigniaOficial from "./InsigniaOficial";
import FichaPartido from "./FichaPartido";

const COLOR_RESULTADO = {
  Victoria: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  Empate: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  Derrota: "bg-rose-500/20 text-rose-300 border-rose-500/40",
};

// escudo chico del listado; si el club no tiene imagen se muestra su sigla
const EscudoMini = ({ src, nombre, sigla }) => (
  <div className="w-6 h-6 shrink-0 flex items-center justify-center">
    {src ? (
      <img src={src} alt={nombre} width="20" height="20" loading="lazy" decoding="async" className="w-5 h-5 object-contain" />
    ) : (
      <span className="w-5 h-5 rounded-full border border-white/20 bg-white/5 text-[9px] font-black text-neutral-300 flex items-center justify-center">
        {sigla}
      </span>
    )}
  </div>
);

// fila del listado: grilla de 12 columnas (4 datos, 6 enfrentamiento, 2 acciones) para que todo quede alineado
const PartidoFila = ({
  partido,
  estaExpandido,
  onAlternarFicha,
  puedeEliminar,
  confirmandoEliminar,
  onPedirEliminar,
  onConfirmarEliminar,
  onCancelarEliminar,
}) => {
  const esAnterior = partido.tipo === "anterior";
  const esLocal = partido.condicion === "Local";
  const marcador = esAnterior ? textoMarcador(partido) : null;

  // identificacion estricta de local y visita
  const coloColo = { nombre: "Colo-Colo", escudo: ESCUDO_COLO_COLO, sigla: "CC" };
  const rival = { nombre: partido.rival, escudo: resolverEscudoRival(partido), sigla: siglaRival(partido) };
  const local = esLocal ? coloColo : rival;
  const visita = esLocal ? rival : coloColo;

  return (
    <article
      className={`border transition-all duration-200 ${
        estaExpandido
          ? "border-white bg-[#0e0e0e] shadow-xl"
          : "border-white/10 bg-[#0a0a0a]/80 hover:border-white/30 hover:bg-[#0c0c0c] hover:-translate-y-0.5"
      }`}
    >
      <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 items-center gap-4">
        {/* columna izquierda (4 columnas): fecha, hora, torneo y estadio */}
        <div className="md:col-span-4 flex items-center gap-3.5 min-w-0">
          <div className="w-14 text-center border-r border-white/10 pr-3.5 shrink-0">
            <span className="text-[10px] uppercase font-bold text-neutral-400 block leading-tight">
              {fechaCorta(partido.fecha)}
            </span>
            <span className="text-xs sm:text-sm font-black text-white font-mono block mt-0.5">
              {horaPorConfirmar(partido) ? "--:--" : partido.hora}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] uppercase font-bold text-white tracking-wider truncate">
                {partido.torneo}
              </span>
              {partido.jornada && (
                <>
                  <span className="text-neutral-700 text-xs">•</span>
                  <span className="text-[10px] uppercase font-bold text-neutral-400">{partido.jornada}</span>
                </>
              )}
              {partido.condicion && (
                <span
                  className={`text-[9px] uppercase font-bold px-1.5 py-0.5 border ${
                    esLocal
                      ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
                      : "border-sky-500/40 text-sky-400 bg-sky-500/10"
                  }`}
                >
                  {partido.condicion}
                </span>
              )}
              {!esAnterior && horaPorConfirmar(partido) && (
                <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 border border-amber-500/40 text-amber-300 bg-amber-500/10">
                  Horario por confirmar
                </span>
              )}
              {partido.externalId && <InsigniaOficial />}
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate" title={partido.estadio || undefined}>
              {partido.estadio || "Estadio por confirmar"}
            </p>
          </div>
        </div>

        {/* columna central (6 columnas): enfrentamiento alineado en el eje vertical */}
        <div className="md:col-span-6 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 w-full">
          {/* equipo local: texto a la derecha + escudo pegado al centro */}
          <div className="flex items-center justify-end gap-2 text-right min-w-0">
            <span className="text-xs sm:text-sm font-black uppercase text-white tracking-wider truncate">
              {local.nombre}
            </span>
            <EscudoMini src={local.escudo} nombre={local.nombre} sigla={local.sigla} />
          </div>

          {/* vs o marcador central: ancho fijo para que todas las filas queden en la misma posicion */}
          <div className="w-24 sm:w-28 flex justify-center shrink-0">
            {marcador ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-xs sm:text-sm font-black text-white font-mono bg-white/5 border border-white/10 px-2 py-0.5">
                  {marcador}
                </span>
                {partido.resultado && (
                  <span
                    className={`text-[9px] uppercase font-black px-1.5 py-0.5 border ${
                      COLOR_RESULTADO[partido.resultado] || COLOR_RESULTADO.Derrota
                    }`}
                  >
                    {partido.resultado.slice(0, 3).toUpperCase()}
                  </span>
                )}
              </div>
            ) : (
              <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-white/5 border border-white/10 text-neutral-400">
                VS
              </span>
            )}
          </div>

          {/* equipo visita: escudo pegado al centro + texto a la izquierda */}
          <div className="flex items-center justify-start gap-2 text-left min-w-0">
            <EscudoMini src={visita.escudo} nombre={visita.nombre} sigla={visita.sigla} />
            <span className="text-xs sm:text-sm font-black uppercase text-white tracking-wider truncate">
              {visita.nombre}
            </span>
          </div>
        </div>

        {/* columna derecha (2 columnas): acciones */}
        <div className="md:col-span-2 flex items-center gap-2 justify-end min-w-0">
          {esAnterior && (
            <button
              type="button"
              onClick={onAlternarFicha}
              aria-expanded={estaExpandido}
              className="text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 border border-white/15 text-neutral-300 hover:text-white hover:border-white transition-colors cursor-pointer"
            >
              {estaExpandido ? "Ocultar Ficha" : "Ver Ficha"}
            </button>
          )}

          {/* solo admin puede eliminar partidos programados */}
          {puedeEliminar && (
            <button
              type="button"
              onClick={onPedirEliminar}
              className="text-[10px] uppercase font-bold text-rose-400 hover:text-rose-300 p-1.5 cursor-pointer"
              title="Eliminar partido programado"
            >
              Eliminar
            </button>
          )}
        </div>
      </div>

      {/* confirmacion inline de eliminacion, pegada al partido para que no se pierda en listas largas */}
      {confirmandoEliminar && (
        <div className="border-t border-rose-500/50 bg-rose-950/30 p-4 flex items-center justify-between gap-3 flex-wrap text-xs animate-fade-in">
          <span className="text-rose-200">¿Confirmas la eliminación de este partido del fixture oficial?</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onConfirmarEliminar}
              className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] uppercase px-3 py-1.5 cursor-pointer"
            >
              Sí, eliminar
            </button>
            <button
              type="button"
              onClick={onCancelarEliminar}
              className="border border-white/20 text-neutral-300 hover:text-white font-bold text-[10px] uppercase px-3 py-1.5 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* panel desplegable con la ficha tecnica de partidos finalizados */}
      {esAnterior && estaExpandido && <FichaPartido partido={partido} />}
    </article>
  );
};

export default PartidoFila;
