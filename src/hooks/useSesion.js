import { useMemo, useSyncExternalStore } from "react";
import { suscribirSesion, obtenerVersionSesion, obtenerUsuario, esModoDemo, obtenerToken } from "../data/authData";

// entrega la sesion actual y vuelve a renderizar cuando cambia (login, logout, cambio de rol en el demo)
export function useSesion() {
  const version = useSyncExternalStore(suscribirSesion, obtenerVersionSesion);

  return useMemo(() => {
    const usuario = obtenerUsuario();
    const esDemo = esModoDemo();
    return { usuario, rol: usuario?.rol || null, esDemo, autenticado: esDemo || Boolean(obtenerToken()) };
    // la version es la que indica que hay que volver a leer la sesion
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);
}
