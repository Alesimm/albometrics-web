// almacen del modo demo visual: todo vive en sessionStorage, asi cada pestaña parte limpia
// y nada de lo que haga un visitante toca la base de datos real. si el navegador bloquea
// el almacenamiento, los datos quedan en memoria mientras dure la visita.

const PREFIJO = "cc_demo:";
const memoria = new Map();

function leer(clave) {
  try {
    return sessionStorage.getItem(clave);
  } catch {
    return memoria.get(clave) ?? null;
  }
}

function escribir(clave, valor) {
  try {
    sessionStorage.setItem(clave, valor);
  } catch {
    memoria.set(clave, valor);
  }
}

// devuelve la lista guardada o una copia de los datos iniciales
export function leerColeccion(nombre, inicial) {
  try {
    const guardado = leer(PREFIJO + nombre);
    if (guardado) return JSON.parse(guardado);
  } catch {
    // si el dato guardado esta dañado se vuelve a los datos iniciales
  }
  return structuredClone(inicial);
}

export function guardarColeccion(nombre, lista) {
  escribir(PREFIJO + nombre, JSON.stringify(lista));
  return lista;
}

// borra todo lo que el visitante cambio y deja el demo como recien abierto
export function reiniciarDemo() {
  memoria.clear();
  try {
    Object.keys(sessionStorage)
      .filter((clave) => clave.startsWith(PREFIJO))
      .forEach((clave) => sessionStorage.removeItem(clave));
  } catch {
    // sin almacenamiento disponible basta con limpiar la memoria
  }
}

// id corto con prefijo legible, igual que los del backend (ej. "jug-m3k9x2ab")
export const idDemo = (prefijo) => `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// fecha de hoy en formato AAAA-MM-DD
export const hoyIso = () => new Date().toISOString().slice(0, 10);
