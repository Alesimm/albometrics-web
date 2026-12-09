import { ROLES, ETIQUETA_ROL, cambiarRolDemo } from "../data/authData";

// nombres cortos para que el selector quepa en una fila en pantallas de telefono
const ETIQUETA_CORTA = { ADMIN: "Admin", CUERPO_TECNICO: "Técnico", ANALISTA_LECTURA: "Analista" };

// franja superior del modo demo visual: deja claro que nada es real, permite cambiar de rol en vivo,
// reiniciar los datos de ejemplo y salir hacia el acceso con cuenta.
const BarraDemo = ({ rol, onReiniciar, onSalir }) => (
  <div
    role="region"
    aria-label="Modo demo visual"
    className="relative z-40 shrink-0 border-b border-amber-400/30 bg-amber-400/[0.07] px-3 sm:px-8 lg:px-12 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
  >
    <div className="flex items-center gap-2.5 min-w-0">
      <span className="w-1.5 h-1.5 bg-amber-400 shrink-0" aria-hidden="true"></span>
      <span className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300 whitespace-nowrap">
        Modo Demo Visual
      </span>
      <span className="hidden md:inline text-[10px] text-neutral-400 truncate">
        Datos de ejemplo: tus cambios viven solo en esta pestaña y no tocan la base real.
      </span>
    </div>

    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Ver el demo como" className="flex items-center gap-0.5 border border-white/10 bg-black/40 p-0.5">
        {ROLES.map((opcion) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={rol === opcion}
            aria-label={ETIQUETA_ROL[opcion]}
            onClick={() => cambiarRolDemo(opcion)}
            className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap ${
              rol === opcion ? "bg-amber-300 text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            <span className="sm:hidden">{ETIQUETA_CORTA[opcion]}</span>
            <span className="hidden sm:inline">{ETIQUETA_ROL[opcion]}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onReiniciar}
        aria-label="Reiniciar demo"
        className="border border-white/15 hover:border-white/40 text-neutral-300 hover:text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1.5 cursor-pointer whitespace-nowrap"
      >
        Reiniciar<span className="hidden sm:inline"> demo</span>
      </button>
      <button
        type="button"
        onClick={onSalir}
        className="border border-white/15 hover:border-white/40 text-neutral-300 hover:text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1.5 cursor-pointer whitespace-nowrap"
      >
        Salir
      </button>
    </div>
  </div>
);

export default BarraDemo;
