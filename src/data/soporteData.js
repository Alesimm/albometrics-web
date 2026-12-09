// tickets de ejemplo de la mesa de ayuda. los usa el adaptador del modo demo (src/demo/rutas/soporte.js)
// como punto de partida; con sesion real los tickets vienen de /api/v1/soporte.

export const TICKETS_INICIALES = [
  {
    id: "tk-101",
    nombreSolicitante: "Jorge Almirón",
    email: "j.almiron@colocolo.cl",
    departamento: "Cuerpo Técnico",
    categoria: "Métricas & Estadísticas",
    prioridad: "Alta",
    asunto: "Sincronización de velocidad punta en módulo de Rendimiento",
    descripcion:
      "Los reportes de la práctica matutina del jueves no están promediando las aceleraciones por encima de 25 km/h en los laterales.",
    fecha: "2026-05-02",
    estado: "Resuelto",
    respuestaTecnica:
      "Mesa de Ayuda TI: Se recalibró el convertidor telemétrico de GPS Catapult. Los datos ya se reflejan en el radar de Rendimiento.",
  },
  {
    id: "tk-102",
    nombreSolicitante: "Dr. Roberto Yáñez",
    email: "r.yanez@colocolo.cl",
    departamento: "Área Médica",
    categoria: "Incidencia Técnica",
    prioridad: "Media",
    asunto: "Actualización de protocolo en fichas de reintegro deportivo",
    descripcion:
      "Requerimos añadir una anotación sobre el test de fuerza isocinética en los futbolistas con alta médica reciente.",
    fecha: "2026-05-03",
    estado: "En Revisión",
    respuestaTecnica:
      "Soporte CC: Requerimiento derivado al equipo de desarrollo para la próxima actualización de campos clínicos.",
  },
  {
    id: "tk-103",
    nombreSolicitante: "Maximiliano Velázquez",
    email: "m.velazquez@colocolo.cl",
    departamento: "Cuerpo Técnico",
    categoria: "Cuentas & Accesos",
    prioridad: "Urgente",
    asunto: "Habilitación de acceso analítico para nuevo preparador asistente",
    descripcion:
      "Solicitamos credenciales con rol de Entrenador para el cuerpo técnico auxiliar de cara al partido del fin de semana.",
    fecha: "2026-05-04",
    estado: "Abierto",
    respuestaTecnica:
      "En espera de validación de credenciales por la coordinación del club.",
  },
  {
    id: "tk-104",
    nombreSolicitante: "Matías Camacho",
    email: "m.camacho@colocolo.cl",
    departamento: "Coordinación Deportiva",
    categoria: "Sugerencia",
    prioridad: "Baja",
    asunto: "Exportación de fixture oficial a formato imprimible",
    descripcion:
      "Sería de gran utilidad poder descargar el listado de los próximos 5 encuentros del campeonato en una ficha resumen.",
    fecha: "2026-05-04",
    estado: "Abierto",
    respuestaTecnica:
      "Ticket registrado en el backlog de mejoras visuales del sistema.",
  },
];
