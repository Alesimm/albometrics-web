import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { iniciarSesion } from "../services/api";
import { clienteConsultas } from "../services/consultas";
import { guardarSesion, iniciarDemo, haySesion, ROLES, ETIQUETA_ROL } from "../data/authData";
import { useEstadoServidor } from "../hooks/useEstadoServidor";

// cambia el color del borde si el campo tiene error
const claseInput = (error) =>
  `w-full bg-[#060606] border p-3.5 text-white text-sm antialiased focus:outline-none transition-colors duration-200 ${
    error ? "border-red-500/80 focus:border-red-500" : "border-white/15 focus:border-white/40"
  }`;

const PUNTOS_CLAVE = [
  { titulo: "Datos reales", detalle: "Plantel, fixture, tabla y noticias de Colo-Colo sincronizados desde fuentes públicas." },
  { titulo: "3 roles", detalle: "Administrador, cuerpo técnico y analista ven y editan cosas distintas." },
  { titulo: "8 módulos", detalle: "Plantel, rendimiento, pizarra táctica, calendario, centro médico y soporte." },
];

const TEXTO_SERVIDOR = {
  consultando: { texto: "Consultando servidor…", color: "bg-neutral-500", pulso: true },
  activo: { texto: "Servidor en línea", color: "bg-emerald-400", pulso: false },
  despertando: { texto: "Despertando servidor… puede tardar cerca de un minuto", color: "bg-amber-400", pulso: true },
  "sin-conexion": { texto: "Servidor sin conexión. El demo visual sigue disponible", color: "bg-red-500", pulso: false },
};

// bloque de entrada al demo: un clic y sin escribir nada
const AccesoDemo = ({ onEntrar }) => (
  <div className="space-y-4">
    <button
      type="button"
      onClick={() => onEntrar("ADMIN")}
      className="w-full sm:w-auto bg-white text-black border border-white font-extrabold uppercase tracking-[0.16em] text-xs px-6 py-4 hover:bg-neutral-200 transition-colors cursor-pointer flex items-center justify-center gap-3"
    >
      <span>Explorar Demo Visual</span>
      <span aria-hidden="true">→</span>
    </button>
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[10px] uppercase tracking-[0.14em] text-neutral-500 font-semibold">O entra como</span>
      {ROLES.map((rol) => (
        <button
          key={rol}
          type="button"
          onClick={() => onEntrar(rol)}
          className="border border-white/15 hover:border-white/50 text-neutral-300 hover:text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 cursor-pointer"
        >
          {ETIQUETA_ROL[rol]}
        </button>
      ))}
    </div>
    <p className="text-[11px] text-neutral-500 leading-relaxed max-w-md">
      Sin registro ni contraseñas. Abre al instante, con datos de ejemplo que viven solo en tu pestaña.
    </p>
  </div>
);

const Login = () => {
  const navigate = useNavigate();
  const estadoServidor = useEstadoServidor();

  // lo que escribe el usuario y los errores de cada campo
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({ correo: "", password: "" });

  // estado del envio y mensaje que devuelve el servidor (credenciales malas, backend apagado, etc.)
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");

  // quien ya tiene sesion (real o demo) entra directo
  if (haySesion()) return <Navigate to="/dashboard" replace />;

  const entrarAlDemo = (rol) => {
    clienteConsultas.clear();
    iniciarDemo(rol);
    navigate("/dashboard");
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    // validacion basica en el cliente; la politica real de contraseñas vive en el backend
    const nuevosErrores = {
      correo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()) ? "" : "Ingresa un correo válido.",
      password: password.length > 0 && password.length <= 72 ? "" : "Ingresa tu contraseña (máximo 72 caracteres).",
    };
    setErrores(nuevosErrores);
    if (nuevosErrores.correo || nuevosErrores.password) return;

    setCargando(true);
    setErrorServidor("");

    try {
      const { token, usuario } = await iniciarSesion(correo.trim(), password);
      clienteConsultas.clear();
      guardarSesion(token, usuario);
      navigate("/dashboard");
    } catch (error) {
      setErrorServidor(error.message);
      setCargando(false);
    }
  };

  const servidor = TEXTO_SERVIDOR[estadoServidor];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#050505] bg-[url('/photos/bg-tactica.webp')] bg-cover bg-center bg-no-repeat relative">
      {/* filtro oscuro para contraste limpio */}
      <div className="absolute inset-0 bg-black/80 z-0"></div>

      {/* lado izquierdo: presentacion del proyecto y entrada al demo visual */}
      <section
        aria-labelledby="titulo-portada"
        className="relative z-10 w-full lg:w-[54%] p-6 sm:p-10 lg:p-12 xl:p-20 flex flex-col justify-between gap-10 animate-login-enter lg:border-r border-white/10"
      >
        <div className="flex items-center gap-3 select-none">
          <img src="/photos/logo-escudo-blanco.webp" alt="" width="40" height="40" fetchPriority="high" decoding="async" className="w-9 sm:w-10 h-auto" />
          <div>
            <p className="text-white font-extrabold uppercase tracking-[0.18em] leading-none text-sm">AlboMetrics</p>
            <p className="text-neutral-500 font-semibold uppercase tracking-[0.2em] text-[10px] leading-none mt-1.5">
              Analítica deportiva · Colo-Colo
            </p>
          </div>
        </div>

        <div className="max-w-xl space-y-7">
          <div className="space-y-4">
            <h1 id="titulo-portada" className="text-4xl sm:text-5xl xl:text-6xl font-extrabold text-white tracking-tight leading-[1.06]">
              Analítica estratégica para el cuerpo técnico.
            </h1>
            <p className="text-neutral-300 text-base xl:text-lg leading-relaxed max-w-lg">
              Plantel, rendimiento, pizarra táctica, calendario y centro médico en un solo lugar, con datos reales del club.
            </p>
          </div>

          <AccesoDemo onEntrar={entrarAlDemo} />
        </div>

        <div className="space-y-5">
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-5">
            {PUNTOS_CLAVE.map((punto) => (
              <div key={punto.titulo}>
                <dt className="text-[11px] font-black uppercase tracking-[0.16em] text-white">{punto.titulo}</dt>
                <dd className="text-[11px] text-neutral-400 leading-relaxed mt-1">{punto.detalle}</dd>
              </div>
            ))}
          </dl>
          <p className="text-neutral-600 text-[10px] uppercase tracking-[0.18em] font-semibold">
            Proyecto personal de portafolio · no afiliado oficialmente al club
          </p>
        </div>
      </section>

      {/* lado derecho: acceso real con cuenta */}
      <section
        aria-labelledby="titulo-acceso"
        className="relative z-10 w-full lg:w-[46%] flex items-center justify-center p-4 sm:p-10 xl:p-16 bg-black/50 backdrop-blur-sm animate-login-enter"
      >
        <div className="w-full max-w-md bg-[#080808]/95 border border-white/15 p-6 sm:p-9 shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
          <div className="mb-6 border-b border-white/10 pb-5">
            <h2 id="titulo-acceso" className="text-2xl sm:text-3xl font-extrabold text-white uppercase tracking-tight mb-2">
              Acceso con cuenta
            </h2>
            <p className="text-neutral-400 text-xs font-medium">Para personal con una cuenta creada por un administrador.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            <div className="space-y-2">
              <label htmlFor="login-correo" className="block text-neutral-300 text-[11px] font-bold uppercase tracking-[0.12em]">
                Correo
              </label>
              <input
                id="login-correo"
                type="email"
                autoComplete="username"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                aria-invalid={Boolean(errores.correo)}
                aria-describedby={errores.correo ? "error-correo" : undefined}
                className={claseInput(errores.correo)}
                placeholder="nombre@club.cl"
              />
              {errores.correo && (
                <p id="error-correo" className="text-red-400 text-xs font-semibold">
                  {errores.correo}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="login-password" className="block text-neutral-300 text-[11px] font-bold uppercase tracking-[0.12em]">
                Contraseña
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errores.password)}
                aria-describedby={errores.password ? "error-password" : undefined}
                className={claseInput(errores.password)}
                placeholder="••••••••••••"
              />
              {errores.password && (
                <p id="error-password" className="text-red-400 text-xs font-semibold">
                  {errores.password}
                </p>
              )}
            </div>

            {/* error que responde el servidor */}
            {errorServidor && (
              <p role="alert" className="text-red-400 text-xs font-semibold border border-red-500/40 bg-red-500/5 p-3">
                {errorServidor}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-transparent text-white border border-white/40 font-extrabold uppercase tracking-[0.16em] text-xs p-4 hover:enabled:bg-white hover:enabled:text-black transition-colors duration-200 cursor-pointer flex items-center justify-center gap-3 disabled:cursor-wait disabled:text-neutral-400"
            >
              {cargando && <span className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white animate-spin" aria-hidden="true" />}
              <span>{cargando ? "Verificando credenciales…" : "Ingresar"}</span>
            </button>

            {/* estado del backend: el plan gratuito duerme el servidor cuando nadie lo usa */}
            <p role="status" className="flex items-center gap-2 text-[11px] text-neutral-400">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${servidor.color} ${servidor.pulso ? "animate-pulse" : ""}`} aria-hidden="true"></span>
              {servidor.texto}
            </p>

            <p className="text-[11px] text-neutral-500 border-t border-white/10 pt-4 leading-relaxed">
              No hay registro público: las cuentas las crea un administrador. La sesión dura 2 horas y se cierra al
              cerrar la pestaña.
            </p>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Login;
