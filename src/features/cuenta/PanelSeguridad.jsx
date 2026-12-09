import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import { clienteConsultas } from "../../services/consultas";
import { guardarUsuario, cerrarSesion } from "../../data/authData";
import { Panel, Campo, Aviso } from "./Piezas";
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, BOTON_PELIGRO, errorDePassword } from "./comunes";

const VACIO = { actual: "", nueva: "", repetida: "" };

// cambio de contraseña y cierre de sesion en todos los dispositivos
const PanelSeguridad = ({ esDemo }) => {
  const navigate = useNavigate();
  const [campos, setCampos] = useState(VACIO);
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmandoCierre, setConfirmandoCierre] = useState(false);

  const cambiar = (clave) => (e) => setCampos((previo) => ({ ...previo, [clave]: e.target.value }));

  const handleCambiarPassword = async (e) => {
    e.preventDefault();
    const error = !campos.actual
      ? "Ingresa tu contraseña actual."
      : errorDePassword(campos.nueva) || (campos.nueva !== campos.repetida ? "Las contraseñas nuevas no coinciden." : "");
    if (error) return setAviso({ error: true, texto: error });

    setEnviando(true);
    try {
      const res = await api.put("/api/v1/auth/password", { passwordActual: campos.actual, passwordNueva: campos.nueva });
      // el backend invalida las sesiones anteriores y entrega un token nuevo para seguir en esta
      if (res.token) guardarUsuario(res.usuario, res.token);
      setCampos(VACIO);
      setAviso({ texto: res.mensaje || "Contraseña actualizada." });
    } catch (errorApi) {
      setAviso({ error: true, texto: errorApi.message });
    } finally {
      setEnviando(false);
    }
  };

  const handleCierreGlobal = async () => {
    setEnviando(true);
    try {
      const res = await api.post("/api/v1/auth/logout");
      setConfirmandoCierre(false);
      if (esDemo) return setAviso({ texto: res.mensaje });
      cerrarSesion();
      clienteConsultas.clear();
      navigate("/login");
    } catch (errorApi) {
      setAviso({ error: true, texto: errorApi.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Panel
      id="panel-seguridad"
      titulo="Seguridad"
      descripcion={
        esDemo
          ? "En el modo demo estas acciones se simulan: no existe una contraseña real que cambiar."
          : "Al cambiar la contraseña se cierran las demás sesiones abiertas con tu cuenta."
      }
    >
      <form onSubmit={handleCambiarPassword} className="grid grid-cols-1 md:grid-cols-3 gap-4" noValidate>
        <Campo id="pass-actual" etiqueta="Contraseña actual" type="password" autoComplete="current-password" value={campos.actual} onChange={cambiar("actual")} />
        <Campo id="pass-nueva" etiqueta="Contraseña nueva" type="password" autoComplete="new-password" ayuda="12 a 72 caracteres, con letras y números." value={campos.nueva} onChange={cambiar("nueva")} />
        <Campo id="pass-repetida" etiqueta="Repetir contraseña nueva" type="password" autoComplete="new-password" value={campos.repetida} onChange={cambiar("repetida")} />
        <div className="md:col-span-3 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={enviando} className={BOTON_PRINCIPAL}>Cambiar contraseña</button>
          {confirmandoCierre ? (
            <span className="flex flex-wrap items-center gap-2 border border-red-500/30 bg-red-500/5 px-3 py-2">
              <span className="text-[11px] text-red-200 font-semibold">¿Cerrar la sesión en todos los dispositivos?</span>
              <button type="button" disabled={enviando} onClick={handleCierreGlobal} className={BOTON_PELIGRO}>Sí, cerrar</button>
              <button type="button" onClick={() => setConfirmandoCierre(false)} className={BOTON_SECUNDARIO}>Cancelar</button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmandoCierre(true)} className={BOTON_SECUNDARIO}>Cerrar sesión en todos los dispositivos</button>
          )}
        </div>
      </form>
      <Aviso aviso={aviso} />
    </Panel>
  );
};

export default PanelSeguridad;
