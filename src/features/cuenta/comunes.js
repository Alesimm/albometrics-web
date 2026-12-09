// estilos de botones y validacion compartidos por los paneles de la pantalla de cuenta

export const BOTON_PRINCIPAL =
  "bg-white text-black hover:enabled:bg-neutral-200 text-[11px] font-black uppercase tracking-[0.14em] px-4 py-3 cursor-pointer disabled:opacity-50 disabled:cursor-wait";
export const BOTON_SECUNDARIO =
  "border border-white/20 hover:enabled:border-white/50 text-neutral-200 text-[11px] font-bold uppercase tracking-[0.14em] px-4 py-3 cursor-pointer disabled:opacity-50 disabled:cursor-wait";
export const BOTON_PELIGRO =
  "border border-red-500/40 hover:enabled:bg-red-500 hover:enabled:text-white text-red-300 text-[11px] font-bold uppercase tracking-[0.14em] px-4 py-3 cursor-pointer disabled:opacity-50 disabled:cursor-wait";

// misma politica que el backend: 12 a 72 caracteres con letras y numeros
export const errorDePassword = (password) => {
  if (password.length < 12) return "La contraseña debe tener al menos 12 caracteres.";
  if (password.length > 72) return "La contraseña no puede superar 72 caracteres.";
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) return "La contraseña debe incluir letras y números.";
  return "";
};
