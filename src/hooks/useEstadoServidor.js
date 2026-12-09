import { useQuery } from "@tanstack/react-query";
import { servidorDisponible } from "../services/api";

const MAXIMO_REINTENTOS = 20;

// consulta /api/health para saber si el backend esta despierto.
// el hosting gratuito duerme el servidor tras 15 minutos sin uso y tarda cerca de un minuto en volver:
// en vez de mantenerlo despierto con pings (gastaria la cuota mensual), se avisa al usuario mientras despierta.
// devuelve "consultando" | "activo" | "despertando" | "sin-conexion".
export function useEstadoServidor() {
  const consulta = useQuery({
    queryKey: ["estado-servidor"],
    queryFn: async () => {
      if (!(await servidorDisponible())) throw new Error("el servidor aun no responde");
      return true;
    },
    retry: MAXIMO_REINTENTOS,
    retryDelay: 4000,
    staleTime: 60 * 1000,
  });

  if (consulta.isSuccess) return "activo";
  if (consulta.isError) return "sin-conexion";
  return consulta.failureCount > 0 ? "despertando" : "consultando";
}
