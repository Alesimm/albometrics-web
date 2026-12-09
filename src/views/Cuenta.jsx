import { useSesion } from "../hooks/useSesion";
import { ETIQUETA_ROL } from "../data/authData";
import PanelSeguridad from "../features/cuenta/PanelSeguridad";
import PanelCuentas from "../features/cuenta/PanelCuentas";
import PanelFuentes from "../features/cuenta/PanelFuentes";

// pantalla de cuenta: datos de la sesion y seguridad para todos; cuentas y fuentes externas solo para el admin
const Cuenta = () => {
  const { usuario, rol, esDemo } = useSesion();
  const esAdmin = rol === "ADMIN";

  return (
    <div className="space-y-8">
      <header className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="inline-block w-1.5 h-1.5 bg-white" aria-hidden="true"></span>
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400">AlboMetrics // Cuenta</span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
          {esAdmin ? "Cuenta y administración" : "Mi cuenta"}
        </h1>
        <dl className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            ["Nombre", usuario?.nombre],
            ["Correo", usuario?.correo],
            ["Rol", ETIQUETA_ROL[rol]],
          ].map(([etiqueta, valor]) => (
            <div key={etiqueta} className="border border-white/10 bg-white/[0.02] p-3 min-w-0">
              <dt className="text-[9px] font-bold uppercase tracking-widest text-neutral-500">{etiqueta}</dt>
              <dd className="font-bold text-white truncate mt-1">{valor || "—"}</dd>
            </div>
          ))}
        </dl>
      </header>

      <PanelSeguridad esDemo={esDemo} />
      {esAdmin && <PanelCuentas idPropio={usuario?.id} />}
      {esAdmin && <PanelFuentes />}
    </div>
  );
};

export default Cuenta;
