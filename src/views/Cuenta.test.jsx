import { beforeEach, describe, expect, it } from "vitest";
import { screen, fireEvent, within } from "@testing-library/react";
import Cuenta from "./Cuenta";
import { renderVista, limpiarEntorno } from "../test/utilidades";

describe("Pantalla de cuenta", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  it("muestra la gestion de cuentas y las fuentes externas solo al administrador", async () => {
    renderVista(<Cuenta />, { rol: "ADMIN" });

    expect(screen.getByRole("heading", { name: /cuenta y administración/i, level: 1 })).toBeInTheDocument();
    expect(await screen.findByText("Analista de Ejemplo")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "ESPN" })).toBeInTheDocument();
  });

  it("oculta la administracion a los roles que no son administrador", () => {
    renderVista(<Cuenta />, { rol: "CUERPO_TECNICO" });

    expect(screen.getByRole("heading", { name: /mi cuenta/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Seguridad" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Cuentas de acceso" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Fuentes de datos externas" })).not.toBeInTheDocument();
  });

  it("rechaza una contraseña nueva que no cumple la politica", () => {
    renderVista(<Cuenta />, { rol: "ANALISTA_LECTURA" });

    fireEvent.change(screen.getByLabelText("Contraseña actual"), { target: { value: "cualquiera" } });
    fireEvent.change(screen.getByLabelText("Contraseña nueva"), { target: { value: "corta1" } });
    fireEvent.change(screen.getByLabelText("Repetir contraseña nueva"), { target: { value: "corta1" } });
    fireEvent.click(screen.getByRole("button", { name: /cambiar contraseña/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/al menos 12 caracteres/i);
  });

  it("permite crear y eliminar una cuenta con confirmacion inline", async () => {
    renderVista(<Cuenta />, { rol: "ADMIN" });
    await screen.findByText("Analista de Ejemplo");

    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Paula Rojas" } });
    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "paula@albometrics.app" } });
    fireEvent.change(screen.getByLabelText("Cargo"), { target: { value: "Kinesióloga" } });
    fireEvent.change(screen.getByLabelText("Contraseña inicial"), { target: { value: "ClaveDePrueba2026" } });
    fireEvent.click(screen.getByRole("button", { name: /^crear cuenta$/i }));

    const cuentas = screen.getByRole("region", { name: "Cuentas de acceso" });
    expect(await within(cuentas).findByText("Paula Rojas")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /eliminar la cuenta de paula rojas/i }));
    fireEvent.click(screen.getByRole("button", { name: /confirmar baja/i }));

    expect(await screen.findByText(/cuenta de paula rojas eliminada/i)).toBeInTheDocument();
    expect(within(cuentas).queryByText("paula@albometrics.app · Kinesióloga")).not.toBeInTheDocument();
  });

  it("simula la sincronizacion de fuentes en el modo demo", async () => {
    renderVista(<Cuenta />, { rol: "ADMIN" });

    fireEvent.click(screen.getByRole("button", { name: /sincronizar ahora/i }));
    expect(await screen.findByText(/sincronizacion simulada/i)).toBeInTheDocument();
  });
});
