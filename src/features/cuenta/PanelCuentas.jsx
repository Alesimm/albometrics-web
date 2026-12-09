import { useState } from "react";
import { api } from "../../services/api";
import { useRecurso } from "../../hooks/useRecurso";
import { ROLES, ETIQUETA_ROL } from "../../data/authData";
import { CargandoBloques, EstadoError } from "../../components/ui/Estados";
import { Panel, Campo, Aviso } from "./Piezas";
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, BOTON_PELIGRO, errorDePassword } from "./comunes";

const NUEVA = { nombre: "", correo: "", cargo: "", rol: "ANALISTA_LECTURA", password: "" };

// gestion de cuentas (solo admin): no existe registro publico, las cuentas se crean aqui
const PanelCuentas = ({ idPropio }) => {
  const { datos: cuentas, cargando, error, recargar, actualizar } = useRecurso("usuarios", "/api/v1/usuarios", (res) => res.usuarios);
  const [campos, setCampos] = useState(NUEVA);
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [porEliminar, setPorEliminar] = useState(null);

  const cambiar = (clave) => (e) => setCampos((previo) => ({ ...previo, [clave]: e.target.value }));

  const handleCrear = async (e) => {
    e.preventDefault();
    const errorLocal =
      campos.nombre.trim().length < 3
        ? "El nombre debe tener al menos 3 caracteres."
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.correo.trim())
          ? "Ingresa un correo válido."
          : campos.cargo.trim().length < 2
            ? "Indica el cargo de la persona."
            : errorDePassword(campos.password);
    if (errorLocal) return setAviso({ error: true, texto: errorLocal });

    setEnviando(true);
    try {
      const res = await api.post("/api/v1/usuarios", { ...campos, nombre: campos.nombre.trim(), correo: campos.correo.trim(), cargo: campos.cargo.trim() });
      actualizar((lista) => [...lista, res.usuario]);
      setCampos(NUEVA);
      setAviso({ texto: `Cuenta de ${res.usuario.nombre} creada. Entrégale la contraseña por un canal seguro.` });
    } catch (errorApi) {
      setAviso({ error: true, texto: errorApi.message });
    } finally {
      setEnviando(false);
    }
  };

  const handleEliminar = async (cuenta) => {
    setEnviando(true);
    try {
      await api.delete(`/api/v1/usuarios/${cuenta.id}`);
      actualizar((lista) => lista.filter((c) => c.id !== cuenta.id));
      setAviso({ texto: `Cuenta de ${cuenta.nombre} eliminada.` });
    } catch (errorApi) {
      setAviso({ error: true, texto: errorApi.message });
    } finally {
      setPorEliminar(null);
      setEnviando(false);
    }
  };

  return (
    <Panel id="panel-cuentas" titulo="Cuentas de acceso" descripcion="No hay registro público: solo un administrador puede crear o eliminar cuentas.">
      {cargando ? (
        <CargandoBloques cantidad={3} alto="h-14" columnas="grid-cols-1" etiqueta="Cargando cuentas" />
      ) : error ? (
        <EstadoError error={error} onReintentar={recargar} titulo="No se pudieron cargar las cuentas" />
      ) : (
        <ul className="divide-y divide-white/5 border border-white/10">
          {cuentas.map((cuenta) => (
            <li key={cuenta.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5">
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {cuenta.nombre}
                  {cuenta.id === idPropio && <span className="ml-2 text-[9px] font-bold uppercase tracking-widest text-neutral-400 border border-white/15 px-1.5 py-0.5">Tú</span>}
                </p>
                <p className="text-[11px] text-neutral-400 truncate">{[cuenta.correo, cuenta.cargo].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-1 border border-white/15 text-neutral-300 bg-white/[0.03]">{ETIQUETA_ROL[cuenta.rol] || cuenta.rol}</span>
                {cuenta.id !== idPropio &&
                  (porEliminar === cuenta.id ? (
                    <>
                      <button type="button" disabled={enviando} onClick={() => handleEliminar(cuenta)} className={BOTON_PELIGRO}>Confirmar baja</button>
                      <button type="button" onClick={() => setPorEliminar(null)} className={BOTON_SECUNDARIO}>Cancelar</button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setPorEliminar(cuenta.id)} aria-label={`Eliminar la cuenta de ${cuenta.nombre}`} className={BOTON_SECUNDARIO}>Eliminar</button>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleCrear} className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/10 pt-5" noValidate>
        <h3 className="md:col-span-2 text-[11px] font-black uppercase tracking-[0.16em] text-white">Crear cuenta</h3>
        <Campo id="cuenta-nombre" etiqueta="Nombre completo" autoComplete="off" value={campos.nombre} onChange={cambiar("nombre")} />
        <Campo id="cuenta-correo" etiqueta="Correo" type="email" autoComplete="off" value={campos.correo} onChange={cambiar("correo")} />
        <Campo id="cuenta-cargo" etiqueta="Cargo" autoComplete="off" value={campos.cargo} onChange={cambiar("cargo")} />
        <div className="space-y-1.5">
          <label htmlFor="cuenta-rol" className="block text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300">Rol</label>
          <select id="cuenta-rol" value={campos.rol} onChange={cambiar("rol")} className="w-full bg-[#060606] border border-white/15 focus:border-white/50 p-3 text-sm text-white focus:outline-none">
            {ROLES.map((rol) => (
              <option key={rol} value={rol}>{ETIQUETA_ROL[rol]}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <Campo id="cuenta-password" etiqueta="Contraseña inicial" type="password" autoComplete="new-password" ayuda="12 a 72 caracteres, con letras y números. La persona puede cambiarla después desde esta misma pantalla." value={campos.password} onChange={cambiar("password")} />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={enviando} className={BOTON_PRINCIPAL}>Crear cuenta</button>
        </div>
      </form>
      <Aviso aviso={aviso} />
    </Panel>
  );
};

export default PanelCuentas;
