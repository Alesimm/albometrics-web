// helpers de texto del panel principal (fechas legibles sin depender de la zona horaria del navegador)

// "2026-10-27" -> "mar, 27 oct 2026"
export const fechaPartido = (fecha) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "")) return "Fecha por confirmar";
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString("es-CL", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// fecha iso -> "hace 3 h", "hace 2 días" o la fecha corta si es mas antigua
export const haceCuanto = (iso, ahora = Date.now()) => {
  const momento = Date.parse(iso);
  if (Number.isNaN(momento)) return "";
  const minutos = Math.max(0, Math.round((ahora - momento) / 60000));
  if (minutos < 60) return minutos <= 1 ? "hace un momento" : `hace ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.round(horas / 24);
  if (dias <= 6) return dias === 1 ? "hace 1 día" : `hace ${dias} días`;
  return new Date(momento).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
};

// texto de procedencia de un dato externo: de donde viene y que tan fresco esta
export const textoFuente = (meta) => {
  if (!meta) return "";
  if (meta.origen === "demo") return "Datos de ejemplo";
  const cuando = meta.actualizadoEn ? ` · actualizado ${haceCuanto(meta.actualizadoEn)}` : "";
  const respaldo = meta.origen === "respaldo" ? " · último dato guardado" : "";
  return `Fuente: ${meta.fuente}${cuando}${respaldo}`;
};

// ordena "AAAA-MM-DD" + "HH:MM" como texto
const marca = (partido) => `${partido.fecha || ""} ${partido.hora || ""}`;

export const ultimoJugado = (partidos) =>
  partidos.filter((p) => p.tipo === "anterior").sort((a, b) => marca(b).localeCompare(marca(a)))[0] || null;

export const proximoPorJugar = (partidos) =>
  partidos.filter((p) => p.tipo === "proximo").sort((a, b) => marca(a).localeCompare(marca(b)))[0] || null;
