// datos de ejemplo del club para el modo demo visual (se usan cuando el backend no responde).
// tabla: snapshot real del campeonato nacional 2026 tomado desde espn el 2026-12-09.

const escudo = (id) => `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`;

// [equipo, sigla, id espn, pj, pg, pe, pp, gf, gc, puntos]
const FILAS = [
  ["Colo-Colo", "COL", 2688, 30, 20, 5, 5, 64, 33, 65],
  ["Universidad de Chile", "UDEC", 4139, 30, 17, 6, 7, 53, 24, 57],
  ["Universidad Católica", "CDUC", 885, 30, 17, 4, 9, 61, 41, 55],
  ["Everton CD", "EVE", 4129, 30, 12, 8, 10, 49, 39, 44],
  ["Coquimbo Unido", "COQ", 8186, 30, 13, 5, 12, 45, 40, 44],
  ["Deportes Limache", "LIM", 19195, 30, 13, 4, 13, 51, 45, 43],
  ["La Serena", "LSE", 4137, 30, 10, 12, 8, 44, 45, 42],
  ["Ñublense", "NUB", 7427, 30, 11, 9, 10, 37, 44, 42],
  ["Deportes Concepcion", "CON", 8110, 30, 11, 6, 13, 31, 36, 39],
  ["Palestino", "PAL", 4422, 30, 11, 5, 14, 40, 44, 38],
  ["Huachipato", "HUA", 4134, 30, 10, 8, 12, 37, 44, 38],
  ["O'Higgins", "OHI", 6072, 30, 10, 5, 15, 36, 46, 35],
  ["Audax Italiano", "AUD", 4138, 30, 8, 10, 12, 32, 40, 34],
  ["Cobresal", "COB", 4133, 30, 9, 6, 15, 43, 54, 33],
  ["Unión La Calera", "ULC", 10144, 30, 9, 6, 15, 28, 44, 33],
  ["Universidad de Concepción", "UDEC", 5362, 30, 7, 5, 18, 25, 57, 26],
];

export const TABLA_DEMO = FILAS.map(([equipo, sigla, id, pj, pg, pe, pp, gf, gc, puntos], i) => ({
  posicion: i + 1,
  equipo,
  sigla,
  escudo: escudo(id),
  pj,
  pg,
  pe,
  pp,
  gf,
  gc,
  dif: gf - gc,
  puntos,
  esColoColo: id === 2688,
}));

const BUSQUEDA_NOTICIAS = "https://news.google.com/search?q=%22Colo-Colo%22&hl=es-419&gl=CL";

// titulares de muestra: con sesion real (o con el backend despierto) se reemplazan por noticias reales
export const NOTICIAS_DEMO = [
  { id: "demo-1", titulo: "Colo-Colo cierra el Campeonato Nacional 2026 en lo más alto de la tabla", fuente: "Titular de ejemplo", fecha: "2026-12-07T15:00:00.000Z", enlace: BUSQUEDA_NOTICIAS },
  { id: "demo-2", titulo: "El cuerpo técnico planifica la pretemporada y los primeros amistosos del año", fuente: "Titular de ejemplo", fecha: "2026-12-06T18:30:00.000Z", enlace: BUSQUEDA_NOTICIAS },
  { id: "demo-3", titulo: "Los juveniles del Cacique suman minutos en el cierre de la Copa Chile", fuente: "Titular de ejemplo", fecha: "2026-12-05T13:10:00.000Z", enlace: BUSQUEDA_NOTICIAS },
  { id: "demo-4", titulo: "El área médica entrega el parte de los jugadores en recuperación", fuente: "Titular de ejemplo", fecha: "2026-12-04T20:45:00.000Z", enlace: BUSQUEDA_NOTICIAS },
];

// cuentas de muestra para la pantalla de administracion (sin contraseñas: el demo no autentica a nadie)
export const CUENTAS_DEMO = [
  { id: "demo", nombre: "Visitante Demo", correo: "demo@albometrics.app", rol: "ADMIN", cargo: "Recorrido de demostración", creadoEn: "2026-12-01T12:00:00.000Z" },
  { id: "usr-demo-tecnico", nombre: "Cuerpo Técnico de Ejemplo", correo: "tecnico@albometrics.app", rol: "CUERPO_TECNICO", cargo: "Ayudante de campo", creadoEn: "2026-12-02T12:00:00.000Z" },
  { id: "usr-demo-analista", nombre: "Analista de Ejemplo", correo: "analista@albometrics.app", rol: "ANALISTA_LECTURA", cargo: "Scouting", creadoEn: "2026-12-03T12:00:00.000Z" },
];
