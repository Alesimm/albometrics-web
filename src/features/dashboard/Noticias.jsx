import { haceCuanto } from "./formato";

// titulares reales del club: cada uno abre la nota original en otra pestaña
const Noticias = ({ noticias }) => (
  <ul className="space-y-3">
    {noticias.map((noticia) => (
      <li key={noticia.id}>
        <a
          href={noticia.enlace}
          target="_blank"
          rel="noopener noreferrer"
          className="block border border-white/10 bg-[#0a0a0a]/80 p-4 hover:border-white/40 transition-colors duration-200 space-y-2 group"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-white/15 text-neutral-300 bg-white/[0.03] truncate">
              {noticia.fuente || "Prensa"}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-medium shrink-0">{haceCuanto(noticia.fecha)}</span>
          </span>
          <span className="block text-sm font-bold text-white leading-snug group-hover:underline underline-offset-4">
            {noticia.titulo}
            <span className="sr-only"> (abre en una pestaña nueva)</span>
          </span>
        </a>
      </li>
    ))}
  </ul>
);

export default Noticias;
