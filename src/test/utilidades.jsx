// utilidades para las pruebas de pantallas: las monta dentro de un router y de un cliente de consultas nuevo,
// en modo demo visual (los datos salen del adaptador local, nunca de la red).

import { render } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { iniciarDemo, cerrarSesion } from "../data/authData";
import { reiniciarDemo } from "../demo/almacen";
import { crearClienteConsultas } from "../services/consultas";

// deja el navegador de prueba sin sesion ni datos guardados (usar en beforeEach)
export function limpiarEntorno() {
  cerrarSesion();
  reiniciarDemo();
  sessionStorage.clear();
  localStorage.clear();
}

// monta una pantalla como la veria un visitante del demo con el rol indicado (null = sin sesion)
export function renderVista(ui, { rol = "ADMIN", ruta = "/" } = {}) {
  if (rol) iniciarDemo(rol);
  const cliente = crearClienteConsultas({ retry: false });

  return render(
    <QueryClientProvider client={cliente}>
      <MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}
