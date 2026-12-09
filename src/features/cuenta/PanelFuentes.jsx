import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { useRecurso } from "../../hooks/useRecurso";
import { CargandoBloques, EstadoError } from "../../components/ui/Estados";
import { haceCuanto } from "../dashboard/formato";
import { Panel, Aviso } from "./Piezas";
import { BOTON_PRINCIPAL } from "./comunes";

const SIN_ESTADO = { fuentes: {}, cache: [] };

// resumen legible de lo que hizo la ultima sincronizacion
const ResumenSincronizacion = ({ resumen }) => (
  <div className="border border-white/10 bg-white/[0.02] p-4 space-y-3 text-xs text-neutral-300">
    <p>
      <strong className="text-white">Plantel:</strong> {resumen.plantel.creados} nuevos · {resumen.plantel.actualizados} actualizados
      <span className="mx-2 text-neutral-600">|</span>
      <strong className="text-white">Partidos:</strong> {resumen.partidos.creados} nuevos · {resumen.partidos.actualizados} actualizados
    </p>
    {resumen.plantel.sinVinculo?.length > 0 && (
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300 mb-1.5">
          Jugadores locales que la fuente no reconoce ({resumen.plantel.sinVinculo.length})
        </p>
        <p className="text-neutral-400 leading-relaxed">
          No se modifican: revisa en Plantel si siguen en el club.{" "}
          {resumen.plantel.sinVinculo.map((j) => `#${j.dorsal} ${j.nombre}${j.dorsalRepetido ? " (dorsal repetido)" : ""}`).join(", ")}
        </p>
      </div>
    )}
  </div>
);

// estado de las fuentes externas gratuitas (solo admin): cuota usada, pausas por fallos y frescura de la cache
const PanelFuentes = () => {
  const cliente = useQueryClient();
  const { datos, cargando, error, recargar } = useRecurso(
    "club-estado",
    "/api/v1/club/estado",
    (res) => ({ fuentes: res.fuentes, cache: res.cache }),
    { porDefecto: SIN_ESTADO }
  );
  const [sincronizando, setSincronizando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [resumen, setResumen] = useState(null);

  const handleSincronizar = async () => {
    setSincronizando(true);
    setAviso(null);
    try {
      const res = await api.post("/api/v1/club/sincronizar");
      setResumen(res);
      setAviso({ texto: res.mensaje || "Sincronización completada." });
      // plantel, partidos, tabla y noticias pudieron cambiar: se vuelven a pedir al visitarlos
      cliente.invalidateQueries();
    } catch (errorApi) {
      setAviso({ error: true, texto: errorApi.message });
    } finally {
      setSincronizando(false);
    }
  };

  return (
    <Panel
      id="panel-fuentes"
      titulo="Fuentes de datos externas"
      descripcion="Plantel, partidos, tabla y noticias se actualizan solos desde fuentes públicas gratuitas, con caché y un tope diario de consultas para no superar ningún límite."
    >
      {cargando ? (
        <CargandoBloques cantidad={2} alto="h-24" columnas="grid-cols-1 md:grid-cols-2" etiqueta="Cargando estado de las fuentes" />
      ) : error ? (
        <EstadoError error={error} onReintentar={recargar} titulo="No se pudo consultar el estado de las fuentes" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(datos.fuentes).map(([clave, fuente]) => {
              const porcentaje = fuente.tope > 0 ? Math.min(100, Math.round((fuente.usadas / fuente.tope) * 100)) : 0;
              return (
                <div key={clave} className="border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-black uppercase tracking-[0.14em] text-white">{fuente.nombre}</h3>
                    <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border ${fuente.circuito?.abierto ? "border-amber-400/40 text-amber-300 bg-amber-400/10" : "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"}`}>
                      {fuente.circuito?.abierto ? "En pausa por fallos" : "Operativa"}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Consultas usadas hoy en ${fuente.nombre}`}
                    aria-valuemin={0}
                    aria-valuemax={fuente.tope}
                    aria-valuenow={fuente.usadas}
                    className="h-1.5 bg-white/10"
                  >
                    <div className="h-full bg-white" style={{ width: `${porcentaje}%` }} />
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {fuente.usadas} de {fuente.tope} consultas usadas hoy (tope propio al 80% de {fuente.limiteDiario}).
                  </p>
                </div>
              );
            })}
          </div>

          {datos.cache.length > 0 && (
            <ul className="text-[11px] text-neutral-400 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
              {datos.cache.map((entrada) => (
                <li key={entrada.clave} className="flex items-center justify-between gap-3 border-b border-white/5 pb-1.5">
                  <span className="font-mono text-neutral-300 truncate">{entrada.clave}</span>
                  <span className="shrink-0">{haceCuanto(entrada.actualizadoEn)}{entrada.vigente ? "" : " · por renovar"}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
        <button type="button" disabled={sincronizando} onClick={handleSincronizar} className={BOTON_PRINCIPAL}>
          {sincronizando ? "Sincronizando…" : "Sincronizar ahora"}
        </button>
        <span className="text-[11px] text-neutral-500">Actualiza plantel y partidos sin esperar a la caché. Máximo 6 veces por hora.</span>
      </div>
      <Aviso aviso={aviso} />
      {resumen?.plantel && resumen?.partidos && <ResumenSincronizacion resumen={resumen} />}
    </Panel>
  );
};

export default PanelFuentes;
