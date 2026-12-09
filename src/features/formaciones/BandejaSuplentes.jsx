import { esCompatible, tieneMedia, TRAZO_CAMISETA } from "./tactica";

// camiseta que sigue al cursor mientras se arrastra un suplente (solo escritorio)
const ponerImagenDeArrastre = (e, suplente) => {
  if (typeof document === "undefined" || !e.dataTransfer?.setDragImage) return;

  const ghost = document.createElement("div");
  ghost.style.cssText =
    "position:absolute;top:-9999px;left:-9999px;width:48px;height:48px;display:flex;align-items:center;justify-content:center;pointer-events:none;";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("style", "width:100%;height:100%;fill:#ffffff;stroke:#000000;stroke-width:2.5px;");
  const trazo = document.createElementNS("http://www.w3.org/2000/svg", "path");
  trazo.setAttribute("d", TRAZO_CAMISETA);
  svg.appendChild(trazo);

  // el dorsal va como texto (no como html) porque viene de la api
  const dorsal = document.createElement("span");
  dorsal.style.cssText =
    "position:absolute;font-family:monospace;font-weight:900;font-size:12px;color:#000000;margin-top:4px;";
  dorsal.textContent = suplente.dorsal ?? "";

  ghost.append(svg, dorsal);
  document.body.appendChild(ghost);
  e.dataTransfer.setDragImage(ghost, 24, 24);
  setTimeout(() => ghost.remove(), 0);
};

// bandeja de suplentes bajo la cancha: ayuda de uso, aviso del ultimo cambio y tarjetas de la banca.
// un toque elige al suplente (o completa la sustitucion si ya hay un titular seleccionado).
const BandejaSuplentes = ({
  suplentes,
  titularSeleccionado,
  suplenteElegido,
  suplenteArrastrado,
  aviso,
  onCerrarAviso,
  onTocarSuplente,
  onArrastrar,
}) => {
  // guia del paso siguiente segun lo que ya esta seleccionado
  const pasoSiguiente = titularSeleccionado
    ? `Sale ${titularSeleccionado.nombre}: toca en la banca al jugador que entra.`
    : suplenteElegido
    ? `Entra ${suplenteElegido.nombre}: toca en la cancha al titular que sale.`
    : "";

  return (
    <div className="border border-white/10 bg-[#08090b] p-4 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase tracking-[0.2em] text-white">Suplentes</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20">
            {suplentes.length} Disponibles
          </span>
        </div>
      </div>

      {/* ayuda visible: en pantallas tactiles no existe el arrastre, la sustitucion se hace con dos toques */}
      <p className="text-[11px] text-neutral-300 leading-relaxed border-l-2 border-neutral-700 pl-3">
        Toca un titular y luego un suplente para sustituir (o al revés). En escritorio también puedes arrastrar.
      </p>

      {pasoSiguiente && (
        <p role="status" className="text-[11px] font-bold text-white bg-white/[0.06] border border-white/20 px-3 py-2 animate-fade-in">
          {pasoSiguiente}
        </p>
      )}

      {/* aviso situado en la propia bandeja: se ve sin hacer scroll justo donde se toco */}
      {aviso.texto && (
        <div
          role={aviso.esError ? "alert" : "status"}
          className={`border p-3 text-xs font-bold uppercase tracking-wider flex items-center justify-between animate-fade-in ${
            aviso.esError
              ? "border-rose-500/60 bg-rose-950/40 text-rose-300 parpadeo-error"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${aviso.esError ? "bg-rose-400" : "bg-emerald-400"}`}></span>
            <span>{aviso.texto}</span>
          </div>
          <button
            type="button"
            onClick={onCerrarAviso}
            aria-label="Cerrar aviso"
            className="text-neutral-400 hover:text-white text-base ml-3 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {suplentes.length === 0 ? (
        <p className="text-neutral-500 text-xs italic py-2">Este esquema no tiene jugadores en la banca.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {suplentes.map((suplente) => {
            const esArrastrado = suplenteArrastrado?.id === suplente.id;
            const estaElegido = suplenteElegido?.id === suplente.id;
            // con un titular seleccionado se atenuan los que no pueden reemplazarlo
            const fueraDeDemarcacion = Boolean(titularSeleccionado) && !esCompatible(suplente, titularSeleccionado);

            return (
              <div
                key={suplente.id}
                draggable={true}
                onDragStart={(e) => {
                  onArrastrar(suplente);
                  e.dataTransfer.setData("text/plain", String(suplente.id));
                  e.dataTransfer.effectAllowed = "move";
                  ponerImagenDeArrastre(e, suplente);
                }}
                onDragEnd={() => onArrastrar(null)}
                onClick={() => onTocarSuplente(suplente)}
                className={`border p-2.5 transition-all cursor-grab active:cursor-grabbing flex flex-col justify-between group select-none touch-manipulation ${
                  estaElegido ? "border-white bg-white/[0.08]" : "border-white/10 bg-[#0a0a0a] hover:border-white/30"
                } ${esArrastrado ? "opacity-40 border-white/40 scale-95" : fueraDeDemarcacion ? "opacity-40" : ""}`}
                title={`Toca o arrastra la camiseta de ${suplente.nombre} para sustituir`}
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 border bg-white/[0.04] text-neutral-300 border-white/15">
                    {suplente.rol || "—"}
                  </span>
                  {tieneMedia(suplente) && (
                    <span className="text-[10px] font-mono font-bold text-neutral-400">{suplente.media}</span>
                  )}
                </div>

                {/* camiseta del suplente con su dorsal */}
                <div className="flex flex-col items-center justify-center my-1">
                  <div className="relative w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                    <svg
                      viewBox="0 0 64 64"
                      className="w-full h-full fill-[#060606] text-white/80 group-hover:text-white drop-shadow"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      aria-hidden="true"
                    >
                      <path d={TRAZO_CAMISETA} />
                    </svg>
                    <span className="absolute font-mono font-extrabold text-[11px] text-white leading-none mt-1">
                      {suplente.dorsal}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] font-bold text-white uppercase tracking-wider truncate text-center my-1.5">
                  {suplente.nombre}
                </p>

                <button
                  type="button"
                  aria-pressed={estaElegido}
                  onClick={(e) => {
                    e.stopPropagation();
                    onTocarSuplente(suplente);
                  }}
                  className={`w-full text-[9px] font-bold uppercase tracking-wider py-2 border transition-colors cursor-pointer text-center mt-1 ${
                    estaElegido
                      ? "border-white bg-white text-black"
                      : "border-white/10 text-neutral-400 group-hover:border-white group-hover:text-black group-hover:bg-white"
                  }`}
                >
                  {estaElegido ? "Cancelar" : "Sustituir"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BandejaSuplentes;
