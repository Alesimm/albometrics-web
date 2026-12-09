// opciones, validacion y estilos de los tickets de la mesa de ayuda.
// son helpers puros: no guardan estado ni llaman a la api.

export const DEPARTAMENTOS_DISPONIBLES = [
  "Cuerpo Técnico",
  "Analítica & GPS",
  "Área Médica",
  "Coordinación Deportiva",
  "Administración",
];

export const CATEGORIAS_DISPONIBLES = [
  "Incidencia Técnica",
  "Métricas & Estadísticas",
  "Cuentas & Accesos",
  "Sugerencia",
];

export const PRIORIDADES_DISPONIBLES = ["Baja", "Media", "Alta", "Urgente"];

// los mismos estados que acepta PATCH /api/v1/soporte/:id/estado
export const ESTADOS_TICKET = ["Abierto", "En Revisión", "Resuelto"];

// regex para validacion propia de correo electronico
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// formulario vacio; el nombre y el correo parten con los de la cuenta cuando existen
export const formularioInicial = (usuario) => ({
  nombreSolicitante: usuario?.nombre || "",
  email: usuario?.correo || "",
  departamento: "Cuerpo Técnico",
  categoria: "Incidencia Técnica",
  prioridad: "Media",
  asunto: "",
  descripcion: "",
});

// revisa el formulario con los mismos limites del backend y devuelve { campo: mensaje } (vacio = valido)
export function validarTicket(formData) {
  const errores = {};

  // 1. nombre: entre 3 y 80 caracteres
  const nombre = formData.nombreSolicitante.trim();
  if (!nombre) {
    errores.nombreSolicitante = "El nombre del solicitante es obligatorio.";
  } else if (nombre.length < 3) {
    errores.nombreSolicitante = "El nombre debe contener al menos 3 caracteres.";
  } else if (nombre.length > 80) {
    errores.nombreSolicitante = "El nombre no puede superar los 80 caracteres.";
  }

  // 2. correo: validacion regex propia
  const email = formData.email.trim();
  if (!email) {
    errores.email = "El correo de contacto es obligatorio.";
  } else if (!EMAIL_REGEX.test(email)) {
    errores.email = "Ingresa un formato de correo válido (ej: usuario@colocolo.cl).";
  }

  // 3. asunto: entre 5 y 120 caracteres
  const asunto = formData.asunto.trim();
  if (!asunto) {
    errores.asunto = "El asunto de la solicitud es obligatorio.";
  } else if (asunto.length < 5) {
    errores.asunto = "El asunto debe contener al menos 5 caracteres.";
  } else if (asunto.length > 120) {
    errores.asunto = "El asunto no puede superar los 120 caracteres.";
  }

  // 4. descripcion: entre 10 y 2000 caracteres
  const descripcion = formData.descripcion.trim();
  if (!descripcion) {
    errores.descripcion = "La descripción del problema es obligatoria.";
  } else if (descripcion.length < 10) {
    errores.descripcion = "Describe la solicitud con al menos 10 caracteres para poder procesarla.";
  } else if (descripcion.length > 2000) {
    errores.descripcion = "La descripción no puede superar los 2000 caracteres.";
  }

  return errores;
}

// deja solo los campos que acepta POST /api/v1/soporte (el resto lo pone el servidor)
export const prepararEnvio = (formData) => ({
  nombreSolicitante: formData.nombreSolicitante.trim(),
  email: formData.email.trim().toLowerCase(),
  departamento: formData.departamento,
  categoria: formData.categoria,
  prioridad: formData.prioridad,
  asunto: formData.asunto.trim(),
  descripcion: formData.descripcion.trim(),
});

// id del ticket en mayusculas para mostrarlo (tolera ids ausentes)
export const idVisible = (id) => String(id ?? "").toUpperCase();

export const colorPrioridad = (prioridad) => {
  switch (prioridad) {
    case "Urgente":
      return "border-rose-500/40 text-rose-400 bg-rose-500/10";
    case "Alta":
      return "border-amber-500/40 text-amber-400 bg-amber-500/10";
    default:
      return "border-white/15 text-neutral-300 bg-white/[0.03]";
  }
};

export const colorEstado = (estado) => {
  switch (estado) {
    case "Resuelto":
      return "border-emerald-500/40 text-emerald-400 bg-emerald-500/10";
    case "En Revisión":
      return "border-amber-500/40 text-amber-400 bg-amber-500/10";
    default:
      return "border-white/15 text-neutral-300 bg-white/[0.03]";
  }
};
