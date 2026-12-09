// cliente de tanstack query compartido por toda la aplicacion.
// guarda en memoria lo que ya se cargo: volver a una pantalla la muestra al instante y actualiza en segundo plano.

import { QueryClient } from "@tanstack/react-query";

export function crearClienteConsultas(opciones = {}) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        refetchOnWindowFocus: false,
        // reintenta solo fallos de red (status 0), util mientras el backend gratuito despierta
        retry: (intentos, error) => error?.status === 0 && intentos < 2,
        ...opciones,
      },
    },
  });
}

export const clienteConsultas = crearClienteConsultas();
