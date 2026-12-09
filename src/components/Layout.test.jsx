import { beforeEach, describe, expect, it } from "vitest";
import { screen, fireEvent, within } from "@testing-library/react";
import { Routes, Route } from "react-router-dom";
import Layout from "./Layout";
import { api } from "../services/api";
import { esModoDemo, guardarSesion } from "../data/authData";
import { renderVista, limpiarEntorno } from "../test/utilidades";

// monta el layout con una pantalla interna y el login, como en la app real
const renderizarLayout = (opciones) =>
  renderVista(
    <Routes>
      <Route path="/login" element={<p>Pantalla de login</p>} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<p>Contenido del panel</p>} />
      </Route>
    </Routes>,
    { ruta: "/dashboard", ...opciones }
  );

describe("Layout en modo demo visual", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  it("muestra el aviso de modo demo y el selector de rol", async () => {
    renderizarLayout({ rol: "ADMIN" });

    const barra = screen.getByRole("region", { name: /modo demo visual/i });
    expect(within(barra).getByText(/modo demo visual/i)).toBeInTheDocument();
    expect(within(barra).getByRole("button", { name: "Administrador" })).toHaveAttribute("aria-pressed", "true");
    expect(await screen.findByText("Contenido del panel")).toBeInTheDocument();
  });

  it("cambia de rol en vivo y oculta el centro medico al analista", () => {
    renderizarLayout({ rol: "ADMIN" });
    const menu = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(within(menu).getByRole("link", { name: "Centro Médico" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Analista de Lectura" }));

    expect(within(menu).queryByRole("link", { name: "Centro Médico" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Analista de Lectura" })).toHaveAttribute("aria-pressed", "true");
  });

  it("reinicia los datos de ejemplo del demo", async () => {
    renderizarLayout({ rol: "ADMIN" });
    const { jugadores: iniciales } = await api.get("/api/v1/jugadores");
    await api.delete(`/api/v1/jugadores/${iniciales[0].id}`);
    expect((await api.get("/api/v1/jugadores")).jugadores).toHaveLength(iniciales.length - 1);

    fireEvent.click(screen.getByRole("button", { name: /reiniciar demo/i }));

    expect((await api.get("/api/v1/jugadores")).jugadores).toHaveLength(iniciales.length);
  });

  it("sale del demo y vuelve al login", () => {
    renderizarLayout({ rol: "CUERPO_TECNICO" });

    fireEvent.click(screen.getByRole("button", { name: "Salir" }));

    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
    expect(esModoDemo()).toBe(false);
  });
});

describe("Layout con sesion real", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  it("no muestra la barra del demo", () => {
    guardarSesion("token-de-prueba", { id: "usr-1", nombre: "Persona Real", correo: "persona@albometrics.app", rol: "ADMIN", cargo: "Dirección" });

    renderizarLayout({ rol: null });

    expect(screen.queryByRole("region", { name: /modo demo visual/i })).not.toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Navegación principal" })).toBeInTheDocument();
  });
});
