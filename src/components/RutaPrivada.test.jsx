import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import RutaPrivada from "./RutaPrivada";
import { obtenerPerfil } from "../services/api";
import { cambiarRolDemo, iniciarDemo } from "../data/authData";
import { limpiarEntorno } from "../test/utilidades";

// mock del cliente http: la prueba no llama al backend real
vi.mock("../services/api", () => ({
  obtenerPerfil: vi.fn(),
}));

// arma un router con una pantalla privada y el login para comprobar a donde llega el usuario
const renderizarRuta = () =>
  render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route path="/login" element={<p>Pantalla de login</p>} />
        <Route element={<RutaPrivada />}>
          <Route path="/dashboard" element={<p>Contenido privado</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

// router con una pantalla restringida por rol (como el centro medico)
const renderizarRutaConRol = () =>
  render(
    <MemoryRouter initialEntries={["/medico"]}>
      <Routes>
        <Route path="/dashboard" element={<p>Panel inicio</p>} />
        <Route element={<RutaPrivada rolesPermitidos={["ADMIN", "CUERPO_TECNICO"]} />}>
          <Route path="/medico" element={<p>Centro medico confidencial</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe("Guardia de rutas privadas (sesion JWT)", () => {
  beforeEach(() => {
    limpiarEntorno();
    obtenerPerfil.mockReset();
  });

  it("manda al login cuando no hay token guardado", () => {
    renderizarRuta();

    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
    expect(obtenerPerfil).not.toHaveBeenCalled();
  });

  it("mantiene la sesion al recargar cuando el backend valida el token", async () => {
    sessionStorage.setItem("cc_token", "token-vigente");
    obtenerPerfil.mockResolvedValue({
      usuario: { id: "usr-admin", correo: "admin@albometrics.app", rol: "ADMIN" },
    });

    renderizarRuta();

    expect(await screen.findByText("Contenido privado")).toBeInTheDocument();
    expect(obtenerPerfil).toHaveBeenCalledTimes(1);
  });

  it("borra la sesion y manda al login cuando el token ya no es valido", async () => {
    sessionStorage.setItem("cc_token", "token-vencido");
    obtenerPerfil.mockRejectedValue(Object.assign(new Error("Token invalido."), { status: 401 }));

    renderizarRuta();

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
    await waitFor(() => {
      expect(sessionStorage.getItem("cc_token")).toBeNull();
    });
  });

  it("ignora un token guardado en localStorage por versiones anteriores", () => {
    localStorage.setItem("cc_token", "token-antiguo");

    renderizarRuta();

    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
    expect(obtenerPerfil).not.toHaveBeenCalled();
  });

  it("redirige a /dashboard cuando el rol autenticado no tiene permiso en la ruta", async () => {
    sessionStorage.setItem("cc_token", "token-analista");
    obtenerPerfil.mockResolvedValue({
      usuario: { id: "usr-consulta", correo: "consulta@albometrics.app", rol: "ANALISTA_LECTURA" },
    });

    renderizarRutaConRol();

    expect(await screen.findByText("Panel inicio")).toBeInTheDocument();
    expect(screen.queryByText("Centro medico confidencial")).not.toBeInTheDocument();
  });
});

describe("Guardia de rutas privadas (modo demo visual)", () => {
  beforeEach(() => {
    limpiarEntorno();
    obtenerPerfil.mockReset();
  });

  it("deja entrar al demo de inmediato y sin consultar al servidor", () => {
    iniciarDemo("ANALISTA_LECTURA");

    renderizarRuta();

    expect(screen.getByText("Contenido privado")).toBeInTheDocument();
    expect(obtenerPerfil).not.toHaveBeenCalled();
  });

  it("aplica los permisos por rol tambien en el demo y reacciona al cambio de rol en vivo", () => {
    iniciarDemo("CUERPO_TECNICO");

    renderizarRutaConRol();
    expect(screen.getByText("Centro medico confidencial")).toBeInTheDocument();

    act(() => cambiarRolDemo("ANALISTA_LECTURA"));

    expect(screen.getByText("Panel inicio")).toBeInTheDocument();
    expect(screen.queryByText("Centro medico confidencial")).not.toBeInTheDocument();
  });
});
