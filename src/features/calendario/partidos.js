// ayudas puras del calendario: orden, textos y validacion de un partido.
// las fechas llegan como "AAAA-MM-DD" y la hora como "HH:MM": se comparan como texto
// para no depender de la zona horaria del navegador.

// cuantos partidos se muestran de una vez antes del boton "ver mas"
export const TAMANO_PAGINA = 12;

// torneos que siempre aparecen en el filtro, aunque todavia no tengan partidos
export const TORNEOS_BASE = ["Campeonato Nacional", "Copa Libertadores", "Copa Chile"];

export const FORM_PARTIDO_VACIO = {
  rival: "",
  siglaRival: "",
  torneo: "Campeonato Nacional",
  condicion: "Local",
  fecha: "",
  hora: "",
  estadio: "Estadio Monumental David Arellano",
  relevancia: "",
};

const FORMATO_FECHA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

// "2026-11-08 18:00": texto que ordena igual que el calendario
const claveTiempo = (partido) => `${partido.fecha || ""} ${partido.hora || ""}`;

// proximos del mas cercano al mas lejano; anteriores del mas reciente al mas antiguo
export function separarPartidos(partidos) {
  const proximos = partidos
    .filter((p) => p.tipo === "proximo")
    .sort((a, b) => claveTiempo(a).localeCompare(claveTiempo(b)));
  const anteriores = partidos
    .filter((p) => p.tipo === "anterior")
    .sort((a, b) => claveTiempo(b).localeCompare(claveTiempo(a)));
  return { proximos, anteriores };
}

// la fuente oficial entrega una hora de relleno cuando el horario aun no esta definido
export const horaPorConfirmar = (partido) => !partido.hora || partido.estado === "Horario por confirmar";

// "2026-10-27" -> "27/10" (dia/mes, como se escribe en chile)
export function fechaCorta(fecha) {
  const [, mes, dia] = (fecha || "").split("-");
  return mes && dia ? `${dia}/${mes}` : "--/--";
}

// "2026-10-27" -> "27 oct 2026"
export function fechaLegible(fecha) {
  const [anio, mes, dia] = (fecha || "").split("-");
  const nombreMes = MESES[Number(mes) - 1];
  return nombreMes && dia ? `${Number(dia)} ${nombreMes} ${anio}` : fecha || "Por confirmar";
}

// marcador con el local a la izquierda ("2 - 1") o null si el partido no tiene goles cargados
export function textoMarcador(partido) {
  if (partido.golesColoColo == null || partido.golesRival == null) return null;
  return partido.condicion === "Local"
    ? `${partido.golesColoColo} - ${partido.golesRival}`
    : `${partido.golesRival} - ${partido.golesColoColo}`;
}

// sigla del rival; si no viene se arma con las primeras letras del nombre
export const siglaRival = (partido) =>
  partido.siglaRival || (partido.rival || "").replace(/\s+/g, "").slice(0, 3).toUpperCase();

// validacion propia del formulario para programar un partido (devuelve { campo: mensaje })
export function validarPartido(form) {
  const errores = {};
  const rival = form.rival.trim();
  const fecha = form.fecha.trim();
  const hora = form.hora.trim();

  if (!rival) {
    errores.rival = "Debes ingresar el nombre del club rival.";
  } else if (rival.length < 3) {
    errores.rival = "El nombre del rival debe tener al menos 3 caracteres.";
  }

  if (!fecha) {
    errores.fecha = "Debes seleccionar la fecha del partido.";
  } else if (!FORMATO_FECHA.test(fecha)) {
    errores.fecha = "La fecha debe tener el formato AAAA-MM-DD.";
  }

  if (!hora) {
    errores.hora = "Debes ingresar la hora de inicio.";
  } else if (!FORMATO_HORA.test(hora)) {
    errores.hora = "La hora debe tener el formato HH:MM (24 horas).";
  }

  if (!form.estadio.trim()) {
    errores.estadio = "Debes especificar el estadio del encuentro.";
  }

  return errores;
}
