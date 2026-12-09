import { useRecurso } from "../hooks/useRecurso";
import Seccion, { Vacio } from "../features/dashboard/Seccion";
import ResumenCampania from "../features/dashboard/ResumenCampania";
import { UltimoPartido, ProximoPartido } from "../features/dashboard/Partidos";
import TablaPosiciones from "../features/dashboard/TablaPosiciones";
import Noticias from "../features/dashboard/Noticias";
import { textoFuente, ultimoJugado, proximoPorJugar } from "../features/dashboard/formato";

const SIN_TABLA = { tabla: [], meta: null };
const SIN_NOTICIAS = { noticias: [], meta: null };
const MAXIMO_NOTICIAS = 6;

// panel principal: todo lo que muestra es dato real del club (tabla, partidos y noticias).
// cada bloque carga por separado para que una fuente lenta o caida no bloquee a las demas.
const Dashboard = () => {
  const partidos = useRecurso("partidos", "/api/v1/partidos", (res) => res.partidos);
  const tabla = useRecurso("club-tabla", "/api/v1/club/tabla", (res) => ({ tabla: res.tabla, meta: res.meta }), { porDefecto: SIN_TABLA });
  const noticias = useRecurso("club-noticias", "/api/v1/club/noticias", (res) => ({ noticias: res.noticias, meta: res.meta }), { porDefecto: SIN_NOTICIAS });

  const ultimo = ultimoJugado(partidos.datos);
  const proximo = proximoPorJugar(partidos.datos);

  return (
    <div className="space-y-8 relative">
      <header className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2.5 mb-2 flex-wrap">
          <span className="inline-block w-1.5 h-1.5 bg-white" aria-hidden="true"></span>
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400">AlboMetrics // Analítica Deportiva</span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">Panel Principal</h1>
        <p className="text-neutral-400 text-xs font-medium mt-2">Campaña, partidos y actualidad de Colo-Colo</p>
      </header>

      <Seccion id="seccion-campania" titulo="Campaña en el torneo" nota={textoFuente(tabla.datos.meta)} recurso={tabla} alto="h-28">
        {tabla.datos.tabla.length > 0 ? <ResumenCampania tabla={tabla.datos.tabla} /> : <Vacio>La tabla del campeonato aún no está disponible.</Vacio>}
      </Seccion>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-8">
          <Seccion id="seccion-ultimo-partido" titulo="Último Partido" nota={ultimo?.estado || (ultimo ? "Finalizado" : "")} recurso={partidos} alto="h-72">
            {ultimo ? <UltimoPartido partido={ultimo} /> : <Vacio>Todavía no hay partidos jugados registrados.</Vacio>}
          </Seccion>

          <Seccion id="seccion-proximo-partido" titulo="Próximo Partido" recurso={partidos} alto="h-44">
            {proximo ? (
              <ProximoPartido partido={proximo} />
            ) : (
              <Vacio>No hay partidos programados por ahora. El fixture se actualiza solo cuando se publica el calendario oficial.</Vacio>
            )}
          </Seccion>
        </div>

        <Seccion
          id="seccion-noticias"
          titulo="Noticias del club"
          nota={textoFuente(noticias.datos.meta)}
          recurso={noticias}
          alto="h-96"
          className="lg:col-span-5"
        >
          {noticias.datos.noticias.length > 0 ? (
            <Noticias noticias={noticias.datos.noticias.slice(0, MAXIMO_NOTICIAS)} />
          ) : (
            <Vacio>No hay titulares recientes.</Vacio>
          )}
        </Seccion>
      </div>

      <Seccion id="seccion-tabla" titulo="Tabla de posiciones" nota={textoFuente(tabla.datos.meta)} recurso={tabla} alto="h-96">
        {tabla.datos.tabla.length > 0 ? <TablaPosiciones tabla={tabla.datos.tabla} /> : <Vacio>La tabla del campeonato aún no está disponible.</Vacio>}
      </Seccion>
    </div>
  );
};

export default Dashboard;
