import { PARAMETROS, textoPosicion, tieneMedia } from "./tactica";

// cabecera comun de las tarjetas de la columna derecha
const CabeceraPanel = ({ id, titulo, detalle, punto = "bg-white", tonoDetalle = "text-neutral-400" }) => (
  <div className="flex items-center justify-between border-b border-white/10 pb-2">
    <h3 id={id} className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
      <span className={`w-1.5 h-1.5 inline-block ${punto}`}></span>
      {titulo}
    </h3>
    <span className={`text-[10px] font-bold uppercase tracking-widest ${tonoDetalle}`}>{detalle}</span>
  </div>
);

// ficha del futbolista seleccionado en cancha
const FichaTitular = ({ jugador }) => (
  <section aria-labelledby="titulo-ficha-seleccionado" className="border border-white/10 bg-[#0a0a0a]/80 p-5 space-y-3">
    <CabeceraPanel
      id="titulo-ficha-seleccionado"
      titulo="Futbolista en Pizarra"
      detalle={jugador ? "Ficha Activa" : "Sin Selección"}
    />

    {jugador ? (
      <div className="space-y-3 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xl font-black text-white uppercase tracking-wider">{jugador.nombre}</p>
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
              Dorsal #{jugador.dorsal} • {textoPosicion(jugador)}
              {jugador.rol ? ` (${jugador.rol})` : ""}
            </p>
          </div>
          {tieneMedia(jugador) && (
            <div className="text-right">
              <span className="text-xl font-black text-white block leading-none">{jugador.media}</span>
              <span className="text-[9px] font-bold uppercase text-neutral-500">Media</span>
            </div>
          )}
        </div>

        <div className="p-3 bg-white/2 border border-white/5 space-y-1.5 text-xs">
          <div className="flex justify-between text-neutral-400 text-[11px]">
            <span>Demarcación táctica:</span>
            <strong className="text-white">{textoPosicion(jugador)}</strong>
          </div>
          <div className="flex justify-between text-neutral-400 text-[11px]">
            <span>Rol táctico asignado:</span>
            <span className="text-white font-mono">{jugador.rol || "—"}</span>
          </div>
        </div>

        <p className="text-[11px] text-neutral-300 leading-relaxed border-l-2 border-neutral-700 pl-3">
          Para sustituir a {jugador.nombre}, toca a un suplente de la misma demarcación en la banca.
        </p>
      </div>
    ) : (
      <p className="text-neutral-500 text-xs italic py-3 leading-relaxed">
        Toca cualquier futbolista en la cancha táctica para ver su ficha técnica detallada o realizar una sustitución.
      </p>
    )}
  </section>
);

// un parametro tactico con su barra de porcentaje
const SliderTactico = ({ parametro, valor, onCambiar, onAjustando }) => {
  // solo los sliders que mueven fichas avisan que se esta arrastrando (animacion sin retraso)
  const eventosDeAjuste = parametro.mueveFichas
    ? {
        onPointerDown: () => onAjustando(true),
        onPointerUp: () => onAjustando(false),
        onPointerCancel: () => onAjustando(false),
        onTouchStart: () => onAjustando(true),
        onTouchEnd: () => onAjustando(false),
        onBlur: () => onAjustando(false),
      }
    : {};

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold uppercase tracking-wider text-neutral-300">{parametro.titulo}</span>
        <span className="font-black text-white bg-white/10 px-2 py-0.5 border border-white/15">{valor}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={valor}
        onChange={(e) => onCambiar(parametro.clave, Number(e.target.value))}
        {...eventosDeAjuste}
        aria-label={parametro.titulo}
        className="w-full accent-white bg-neutral-800 h-1.5 cursor-pointer"
      />
      <div className="flex items-center justify-between text-[10px] font-medium text-neutral-400">
        <span>{parametro.minimo}</span>
        <span className="text-white font-bold">{parametro.etiqueta(valor)}</span>
        <span>{parametro.maximo}</span>
      </div>
    </div>
  );
};

const LINEAS_BALANCE = [
  { titulo: "Arquero", posicion: "Arquero" },
  { titulo: "Defensas", posicion: "Defensa" },
  { titulo: "Mediocampistas", posicion: "Mediocampo" },
  { titulo: "Delanteros", posicion: "Delantero" },
];

// columna derecha de la pizarra: ficha del titular seleccionado, parametros tacticos y balance del once
const PanelTactico = ({ pizarra, titularSeleccionado, onCambiarParametro, onAjustando }) => (
  <div className="lg:col-span-5 space-y-6">
    <FichaTitular jugador={titularSeleccionado} />

    {/* parametros tacticos con barras de porcentaje interactivas */}
    <section aria-labelledby="titulo-parametros" className="border border-white/10 bg-[#0a0a0a]/80 p-5 space-y-5">
      <CabeceraPanel
        id="titulo-parametros"
        titulo="Parámetros Tácticos del Partido"
        detalle="Ajuste Dinámico"
        tonoDetalle="text-neutral-500"
      />
      {PARAMETROS.map((parametro) => (
        <SliderTactico
          key={parametro.clave}
          parametro={parametro}
          valor={pizarra[parametro.clave]}
          onCambiar={onCambiarParametro}
          onAjustando={onAjustando}
        />
      ))}
    </section>

    {/* balance y resumen de la pizarra */}
    <section aria-labelledby="titulo-balance" className="border border-white/10 bg-[#0a0a0a]/80 p-5 space-y-3">
      <CabeceraPanel
        id="titulo-balance"
        titulo="Balance del Once Titular"
        detalle={`${pizarra.titulares.length} Jugadores`}
        punto="bg-emerald-400"
      />
      <div className="grid grid-cols-2 gap-2 text-xs">
        {LINEAS_BALANCE.map((linea) => (
          <div key={linea.posicion} className="p-3 bg-white/2 border border-white/5 flex justify-between items-center">
            <span className="text-neutral-400 font-bold uppercase text-[10px]">{linea.titulo}</span>
            <span className="text-white font-black">
              {pizarra.titulares.filter((t) => t.posicion === linea.posicion).length}
            </span>
          </div>
        ))}
      </div>
    </section>
  </div>
);

export default PanelTactico;
