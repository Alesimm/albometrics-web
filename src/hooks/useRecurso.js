import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api";
import { useSesion } from "./useSesion";

const VACIO = [];

// carga un recurso de la api (o del demo) y lo deja en cache.
// uso: const { datos, cargando, error, recargar, actualizar } = useRecurso("jugadores", "/api/v1/jugadores", (r) => r.jugadores)
// - datos: lo que devuelve seleccionar (o porDefecto mientras carga).
// - actualizar: funciona como un setState sobre el dato en cache, ej. actualizar((lista) => [...lista, nuevo]).
export function useRecurso(nombre, ruta, seleccionar = (respuesta) => respuesta, { porDefecto = VACIO, activo = true } = {}) {
  const cliente = useQueryClient();
  const { usuario, esDemo } = useSesion();

  // la clave incluye la sesion: el demo y cada cuenta real tienen su propia cache, igual que cada rol del demo
  const clave = [nombre, esDemo ? `demo:${usuario?.rol}` : usuario?.id || "anonimo", ruta];

  const consulta = useQuery({
    queryKey: clave,
    queryFn: async () => seleccionar(await api.get(ruta)),
    enabled: activo,
  });

  const claveTexto = JSON.stringify(clave);

  // otras consultas del mismo recurso (ej. /api/v1/jugadores y /api/v2/jugadores) quedan marcadas como
  // desactualizadas: se vuelven a pedir la proxima vez que una pantalla las use
  const avisarAfines = useCallback(() => {
    cliente.invalidateQueries({
      predicate: (consultaAfin) => consultaAfin.queryKey[0] === nombre && JSON.stringify(consultaAfin.queryKey) !== claveTexto,
    });
  }, [cliente, nombre, claveTexto]);

  const actualizar = useCallback(
    (cambio) => {
      cliente.setQueryData(JSON.parse(claveTexto), (previo) =>
        typeof cambio === "function" ? cambio(previo ?? porDefecto) : cambio
      );
      avisarAfines();
    },
    // porDefecto suele ser un literal nuevo en cada render: no debe cambiar la identidad de la funcion
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cliente, claveTexto, avisarAfines]
  );

  const { refetch } = consulta;
  const recargar = useCallback(() => {
    avisarAfines();
    return refetch();
  }, [avisarAfines, refetch]);

  return {
    datos: consulta.data ?? porDefecto,
    cargando: consulta.isPending && activo,
    error: consulta.isError ? consulta.error : null,
    recargar,
    actualizar,
  };
}
