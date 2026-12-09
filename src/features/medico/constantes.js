// opciones clinicas compartidas por el formulario, los filtros y las fichas del centro medico.

export const TIPOS_LESION = ["Muscular", "Articular", "Ósea", "Sobrecarga", "Ligamentosa"];

export const GRAVEDADES = ["Leve", "Moderada", "Grave"];

export const FASES = ["Rehabilitación Kinésica", "Reintegro Deportivo", "Alta Médica"];

export const ESTADO_BAJA = "Baja Activa";
export const ESTADO_REINTEGRO = "En Reintegro";
export const ESTADO_ALTA = "Alta Médica";

export const ESTADOS_CLINICOS = [ESTADO_BAJA, ESTADO_REINTEGRO, ESTADO_ALTA];

// el estado clinico se deduce de la fase de tratamiento elegida en el formulario
export const estadoSegunFase = (fase) => {
  if (fase === "Reintegro Deportivo") return ESTADO_REINTEGRO;
  if (fase === "Alta Médica") return ESTADO_ALTA;
  return ESTADO_BAJA;
};
