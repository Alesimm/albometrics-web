// reglas puras de la pizarra tactica: parametros, posiciones en cancha, sustituciones y textos tolerantes.

// etiquetas dinamicas para los porcentajes de parametros tacticos
const obtenerEtiquetaBloque = (porcentaje) => {
  if (porcentaje <= 35) return "Baja (Repliegue bajo en área)";
  if (porcentaje <= 70) return "Media (Bloque equilibrado)";
  return "Alta (Presión asfixiante)";
};

const obtenerEtiquetaAnchura = (porcentaje) => {
  if (porcentaje <= 35) return "Estrecho (Cerrar carriles centrales)";
  if (porcentaje <= 70) return "Estándar (Distribución equilibrada)";
  return "Amplio (Apertura máxima por bandas)";
};

const obtenerEtiquetaPresion = (porcentaje) => {
  if (porcentaje <= 35) return "Conservadora (Esperar rival)";
  if (porcentaje <= 70) return "Equilibrada tras pérdida";
  return "Intensa y Continua";
};

const obtenerEtiquetaRitmo = (porcentaje) => {
  if (porcentaje <= 35) return "Pausado y Posicional";
  if (porcentaje <= 70) return "Circulación fluida";
  return "Vertical y Directo";
};

// los 4 parametros tacticos (0 a 100). mueveFichas: el slider desplaza a los jugadores en la cancha.
// porDefecto coincide con el valor que pone el backend cuando el dato no viene.
export const PARAMETROS = [
  {
    clave: "alturaBloque",
    titulo: "Altura del Bloque Defensivo",
    minimo: "0% Baja",
    maximo: "100% Alta",
    etiqueta: obtenerEtiquetaBloque,
    porDefecto: 60,
    mueveFichas: true,
  },
  {
    clave: "anchuraEquipo",
    titulo: "Anchura del Equipo",
    minimo: "0% Estrecho",
    maximo: "100% Amplio",
    etiqueta: obtenerEtiquetaAnchura,
    porDefecto: 60,
    mueveFichas: true,
  },
  {
    clave: "intensidadPresion",
    titulo: "Intensidad de Presión",
    minimo: "0% Conservadora",
    maximo: "100% Asfixiante",
    etiqueta: obtenerEtiquetaPresion,
    porDefecto: 65,
  },
  {
    clave: "ritmoPosesion",
    titulo: "Ritmo y Circulación",
    minimo: "0% Pausado",
    maximo: "100% Directo",
    etiqueta: obtenerEtiquetaRitmo,
    porDefecto: 55,
  },
];

// numero valido o el respaldo (null, undefined y textos no numericos caen al respaldo)
const numeroO = (valor, respaldo) => (valor != null && valor !== "" && Number.isFinite(Number(valor)) ? Number(valor) : respaldo);

// lee los 4 parametros de un esquema (o de la pizarra) y completa los que falten
export const parametrosDe = (origen) =>
  Object.fromEntries(PARAMETROS.map((p) => [p.clave, numeroO(origen?.[p.clave], p.porDefecto)]));

// estado editable de la pizarra a partir de un esquema guardado.
// base es el esquema tal como esta en la cache: sirve para saber si el servidor trajo algo distinto.
export const crearPizarra = (esquema) => ({
  base: esquema,
  titulares: Array.isArray(esquema.titulares) ? esquema.titulares : [],
  suplentes: Array.isArray(esquema.suplentes) ? esquema.suplentes : [],
  ...parametrosDe(esquema),
  hayCambios: false,
});

// quita los datos opcionales vacios de un jugador: el validador del backend no acepta null en ellos
const sinVacios = (jugador) => Object.fromEntries(Object.entries(jugador).filter(([, valor]) => valor != null));

// lo que se envia a la api al guardar la pizarra (solo campos editables)
export const cuerpoPizarra = (pizarra) => ({
  ...parametrosDe(pizarra),
  titulares: pizarra.titulares.map(sinVacios),
  suplentes: pizarra.suplentes.map(sinVacios),
});

// silueta de camiseta compartida por la cancha, la bandeja y la imagen de arrastre (viewBox 0 0 64 64)
export const TRAZO_CAMISETA =
  "M20 10 L26 10 C28 14 36 14 38 10 L44 10 L56 20 L50 28 L44 24 L44 54 L20 54 L20 24 L14 28 L8 20 Z";

// textos que no fallan si el backend no trae el dato
export const nombreEsquema = (esquema) => esquema?.nombre?.trim() || "Esquema sin nombre";
export const textoPosicion = (jugador) => jugador?.posicion || "Sin demarcación";
export const tieneMedia = (jugador) => typeof jugador?.media === "number";

// promedio de calificacion del once titular (solo jugadores con media registrada)
export const mediaDelOnce = (titulares) => {
  const medias = titulares.filter(tieneMedia).map((t) => t.media);
  if (medias.length === 0) return "—";
  return (medias.reduce((acc, m) => acc + m, 0) / medias.length).toFixed(1);
};

// validacion de demarcacion estricta: arquero solo por arquero y jugadores de campo por su misma linea
export const esCompatible = (suplente, titular) => {
  if (!suplente || !titular) return false;
  return titular.posicion === suplente.posicion;
};

// intercambia un suplente con un titular: el que entra hereda el puesto en cancha y el que sale va a la banca
export const intercambiar = (titulares, suplentes, suplente, titular) => {
  const nuevoTitular = { ...suplente, rol: titular.rol, x: titular.x, y: titular.y };
  const nuevoSuplente = {
    id: titular.id,
    dorsal: titular.dorsal,
    nombre: titular.nombre,
    posicion: titular.posicion,
    rol: titular.rol,
    ...(tieneMedia(titular) ? { media: titular.media } : {}),
  };

  return {
    titulares: titulares.map((t) => (t.id === titular.id ? nuevoTitular : t)),
    suplentes: suplentes.map((s) => (s.id === suplente.id ? nuevoSuplente : s)),
  };
};

// posiciones en cancha (porcentajes) segun la altura del bloque y la anchura del equipo
export const calcularPosiciones = (titulares, alturaBloque, anchuraEquipo) =>
  titulares.map((titular) => {
    // el portero permanece en el corazon del area chica bien centrado
    if (titular.rol === "POR") return { ...titular, xCalc: 50, yCalc: 90 };

    // un jugador sin coordenadas guardadas queda en el centro del campo
    const x = numeroO(titular.x, 50);
    const y = numeroO(titular.y, 50);

    // desplazamiento vertical uniforme por linea segun la altura del bloque defensivo
    let factorAmplitudY = 8.0;
    if (titular.posicion === "Defensa") factorAmplitudY = 11.0;
    if (titular.posicion === "Mediocampo") factorAmplitudY = 8.5;
    if (titular.posicion === "Delantero") factorAmplitudY = 6.5;

    const deltaY = ((50 - alturaBloque) / 50) * factorAmplitudY;
    const yCalculada = Math.min(Math.max(y + deltaY, 12), 87);

    // desplazamiento horizontal simetrico segun la anchura del equipo
    let xCalculada = 50;
    if (x < 48) {
      // banda izquierda (extremos, laterales, interiores)
      const deltaX = ((anchuraEquipo - 50) / 50) * (x < 25 ? 9 : 6.5);
      xCalculada = Math.max(x - deltaX, 7);
    } else if (x > 52) {
      // banda derecha
      const deltaX = ((anchuraEquipo - 50) / 50) * (x > 75 ? 9 : 6.5);
      xCalculada = Math.min(x + deltaX, 93);
    }
    // los futbolistas del eje central quedan clavados en 50%

    return { ...titular, xCalc: Number(xCalculada.toFixed(1)), yCalc: Number(yCalculada.toFixed(1)) };
  });
