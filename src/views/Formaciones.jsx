import { useState, useCallback } from "react";
import { CargandoBloques, EstadoError } from "../components/ui/Estados";
import { useFormaciones } from "../features/formaciones/useFormaciones";
import { nombreEsquema } from "../features/formaciones/tactica";
import SelectorEsquemas from "../features/formaciones/SelectorEsquemas";
import CanchaTactica from "../features/formaciones/CanchaTactica";
import BandejaSuplentes from "../features/formaciones/BandejaSuplentes";
import PanelTactico from "../features/formaciones/PanelTactico";
import { ModalNuevoEsquema, ModalEditarEsquema } from "../features/formaciones/ModalesEsquema";

const Formaciones = () => {
  const f = useFormaciones();
  const { esquemaActual, pizarra, puedeEditar } = f;
  const listo = !f.cargando && !f.error;

  // modal abierto: null | "nuevo" | "editar"
  const [modal, setModal] = useState(null);
  const cerrarModal = useCallback(() => setModal(null), []);

  // suplente que se esta arrastrando (mejora de escritorio; en tactil se usa el flujo por toques)
  const [suplenteArrastrado, setSuplenteArrastrado] = useState(null);

  const handleSoltarEnTitular = (titular) => {
    if (suplenteArrastrado) f.sustituir(suplenteArrastrado, titular);
    setSuplenteArrastrado(null);
  };

  return (
    <div className="space-y-8 relative">
      {/* cabecera principal minimalista */}
      <header className="animate-fade-in-up stagger-1 border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-2 flex-wrap">
            <span className="inline-block w-1.5 h-1.5 bg-white"></span>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400">
              AlboMetrics // Táctica y Estrategia
            </span>
            <span className="text-[10px] uppercase font-bold tracking-[0.14em] text-neutral-300 border border-white/15 px-2 py-0.5 bg-white/[0.03]">
              Temporada 2026
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
            Pizarra Táctica
          </h1>
          <p className="text-neutral-400 text-xs font-medium mt-2">
            Distribución posicional, esquemas y parámetros del partido
          </p>
        </div>

        {/* botones de accion segun rol (ADMIN y CUERPO_TECNICO); el resto solo consulta */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {!puedeEditar ? (
            <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 border border-white/15 px-3 py-2 bg-white/2">
              Modo Consulta
            </span>
          ) : (
            listo && (
              <>
                <button
                  type="button"
                  onClick={() => setModal("nuevo")}
                  className="text-[10px] uppercase font-extrabold tracking-wider text-black bg-white hover:bg-neutral-200 px-3.5 py-2.5 transition-colors cursor-pointer"
                >
                  + Nuevo Esquema
                </button>
                {pizarra && (
                  <>
                    <button
                      type="button"
                      onClick={f.guardarConfiguracion}
                      disabled={f.guardando}
                      className="text-[10px] uppercase font-bold tracking-wider text-white border border-white/15 bg-white/[0.03] hover:bg-white hover:text-black px-3.5 py-2.5 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                    >
                      Guardar Configuración
                    </button>
                    <button
                      type="button"
                      onClick={f.restablecer}
                      className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 hover:text-white border border-white/10 hover:border-white/30 px-3.5 py-2.5 bg-white/[0.02] transition-colors cursor-pointer"
                      title="Volver a la última configuración guardada de este esquema"
                    >
                      Restablecer Posiciones
                    </button>
                  </>
                )}
              </>
            )
          )}
        </div>
      </header>

      {/* mensaje de feedback superior */}
      {f.feedback.texto && (
        <div
          role={f.feedback.esError ? "alert" : "status"}
          className={`border p-3.5 text-xs font-bold uppercase tracking-wider flex items-center justify-between animate-fade-in ${
            f.feedback.esError
              ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${f.feedback.esError ? "bg-rose-400" : "bg-emerald-400"}`}></span>
            <span>{f.feedback.texto}</span>
          </div>
          <button
            type="button"
            onClick={f.cerrarFeedback}
            aria-label="Cerrar mensaje"
            className="text-neutral-400 hover:text-white text-sm ml-4 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {f.cargando ? (
        <CargandoBloques cantidad={2} alto="h-96" columnas="grid-cols-1 lg:grid-cols-2" etiqueta="Cargando pizarra táctica" />
      ) : f.error ? (
        <EstadoError error={f.error} onReintentar={f.recargar} titulo="No se pudo cargar la pizarra táctica" />
      ) : !pizarra || !esquemaActual ? (
        // lista vacia: un admin pudo borrar todos los esquemas
        <div className="border border-white/10 bg-[#0a0a0a]/50 p-12 text-center space-y-3">
          <p className="text-sm font-bold uppercase tracking-wider text-neutral-400">
            No hay esquemas tácticos registrados
          </p>
          <p className="text-xs text-neutral-600">
            {puedeEditar
              ? "Crea el primer esquema a partir de una plantilla oficial para volver a usar la pizarra."
              : "Cuando el cuerpo técnico registre un esquema aparecerá aquí."}
          </p>
          {puedeEditar && (
            <button
              type="button"
              onClick={() => setModal("nuevo")}
              className="text-[10px] uppercase font-bold tracking-widest text-white border border-white/20 px-3 py-1.5 hover:bg-white hover:text-black transition-colors cursor-pointer mt-2"
            >
              Crear primer esquema
            </button>
          )}
        </div>
      ) : (
        <>
          <SelectorEsquemas
            esquemas={f.esquemas}
            esquemaActual={esquemaActual}
            puedeEditar={puedeEditar}
            puedeEliminar={f.puedeEliminar}
            onCambiar={f.cambiarFormacion}
            onEditar={() => setModal("editar")}
            onEliminar={f.eliminarEsquema}
          />

          {/* cuerpo principal: cancha con suplentes a la izquierda y parametros a la derecha */}
          <div className="animate-fade-in-up stagger-3 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <section
              aria-labelledby="titulo-cancha"
              className="lg:col-span-7 border border-white/10 bg-[#0d0e11] p-4 sm:p-6 space-y-4 relative overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3 relative z-10">
                <h3 id="titulo-cancha" className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-white inline-block"></span>
                  Pizarra Táctica // {nombreEsquema(esquemaActual)}
                </h3>
                <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">
                  Media Titular: <strong className="text-white">{f.mediaTitular}</strong>
                </span>
              </div>

              <CanchaTactica
                posiciones={f.posiciones}
                titularSeleccionadoId={f.titularSeleccionado?.id}
                suplenteElegido={f.suplenteElegido}
                suplenteArrastrado={suplenteArrastrado}
                ajustandoSlider={f.ajustandoSlider}
                onTocarTitular={f.tocarTitular}
                onSoltar={handleSoltarEnTitular}
              />

              <BandejaSuplentes
                suplentes={f.suplentes}
                titularSeleccionado={f.titularSeleccionado}
                suplenteElegido={f.suplenteElegido}
                suplenteArrastrado={suplenteArrastrado}
                aviso={f.aviso}
                onCerrarAviso={f.cerrarAviso}
                onTocarSuplente={f.tocarSuplente}
                onArrastrar={setSuplenteArrastrado}
              />
            </section>

            <PanelTactico
              pizarra={pizarra}
              titularSeleccionado={f.titularSeleccionado}
              onCambiarParametro={f.cambiarParametro}
              onAjustando={f.setAjustandoSlider}
            />
          </div>
        </>
      )}

      {/* modales de esquemas: cierran solos cuando la api confirma; si falla muestran el error dentro */}
      {modal === "nuevo" && puedeEditar && (
        <ModalNuevoEsquema
          opcionesBase={f.opcionesBase}
          baseInicialId={esquemaActual?.id}
          onCrear={async (datos) => {
            await f.crearEsquema(datos);
            cerrarModal();
          }}
          onCerrar={cerrarModal}
        />
      )}
      {modal === "editar" && puedeEditar && esquemaActual && (
        <ModalEditarEsquema
          esquema={esquemaActual}
          onGuardar={async (datos) => {
            await f.editarEsquema(datos);
            cerrarModal();
          }}
          onCerrar={cerrarModal}
        />
      )}
    </div>
  );
};

export default Formaciones;
