// marca los partidos sincronizados desde la fuente externa (traen externalId)
const InsigniaOficial = ({ className = "" }) => (
  <span
    title="Fecha, rival y resultado sincronizados desde ESPN"
    className={`inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-sky-400/30 text-sky-300 bg-sky-400/10 ${className}`}
  >
    Dato oficial
  </span>
);

export default InsigniaOficial;
