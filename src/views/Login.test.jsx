import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "./Login";
import { iniciarSesion, servidorDisponible } from "../services/api";
import { esModoDemo, obtenerRolDemo, obtenerToken } from "../data/authData";
import { renderVista, limpiarEntorno } from "../test/utilidades";

// mock de useNavigate para verificar la redireccion
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// mock del cliente http: los tests no deben llamar al backend real
vi.mock("../services/api", () => ({
  iniciarSesion: vi.fn(),
  servidorDisponible: vi.fn(),
}));

// el login se muestra sin sesion (rol: null)
const renderizarLogin = () => renderVista(<Login />, { rol: null });

// helper para llenar el formulario y presionar ingresar
const completarYEnviar = (correo, clave) => {
  fireEvent.change(screen.getByLabelText(/^correo$/i), { target: { value: correo } });
  fireEvent.change(screen.getByLabelText(/^contraseña$/i), { target: { value: clave } });
  fireEvent.click(screen.getByRole("button", { name: /^ingresar$/i }));
};

describe("Acceso con cuenta (Login)", () => {
  beforeEach(() => {
    limpiarEntorno();
    mockNavigate.mockClear();
    iniciarSesion.mockReset();
    servidorDisponible.mockReset();
    servidorDisponible.mockResolvedValue(true);
  });

  it("muestra mensajes de error cuando se envian credenciales vacias", () => {
    renderizarLogin();

    fireEvent.click(screen.getByRole("button", { name: /^ingresar$/i }));

    expect(screen.getByText(/ingresa un correo válido/i)).toBeInTheDocument();
    expect(screen.getByText(/ingresa tu contraseña/i)).toBeInTheDocument();

    // no debe navegar ni llamar al backend si hay errores
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(iniciarSesion).not.toHaveBeenCalled();
  });

  it("guarda la sesion solo en la pestaña y redirige a /dashboard cuando el backend acepta las credenciales", async () => {
    iniciarSesion.mockResolvedValue({
      token: "token-de-prueba",
      usuario: { id: "usr-admin", correo: "admin@albometrics.app", rol: "ADMIN" },
    });

    renderizarLogin();
    completarYEnviar("admin@albometrics.app", "una-clave-de-prueba");

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
    expect(iniciarSesion).toHaveBeenCalledWith("admin@albometrics.app", "una-clave-de-prueba");
    expect(sessionStorage.getItem("cc_token")).toBe("token-de-prueba");
    // el token nunca queda guardado de forma permanente
    expect(localStorage.getItem("cc_token")).toBeNull();
  });

  it("muestra el error del servidor y no redirige cuando las credenciales son incorrectas", async () => {
    iniciarSesion.mockRejectedValue(new Error("Correo o contraseña incorrectos."));

    renderizarLogin();
    completarYEnviar("admin@albometrics.app", "equivocada");

    expect(await screen.findByRole("alert")).toHaveTextContent(/correo o contraseña incorrectos/i);
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(obtenerToken()).toBeNull();
  });

  it("avisa que el servidor esta despertando cuando todavia no responde", async () => {
    servidorDisponible.mockResolvedValue(false);

    renderizarLogin();

    expect(await screen.findByText(/despertando servidor/i)).toBeInTheDocument();
  });

  it("indica cuando el servidor esta en linea", async () => {
    renderizarLogin();

    expect(await screen.findByText(/servidor en línea/i)).toBeInTheDocument();
  });
});

describe("Acceso al modo demo visual", () => {
  beforeEach(() => {
    limpiarEntorno();
    mockNavigate.mockClear();
    iniciarSesion.mockReset();
    servidorDisponible.mockReset();
    servidorDisponible.mockResolvedValue(true);
  });

  it("entra al demo con un clic, sin credenciales ni token", () => {
    renderizarLogin();

    fireEvent.click(screen.getByRole("button", { name: /explorar demo visual/i }));

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    expect(esModoDemo()).toBe(true);
    expect(obtenerRolDemo()).toBe("ADMIN");
    expect(obtenerToken()).toBeNull();
    expect(iniciarSesion).not.toHaveBeenCalled();
  });

  it("permite entrar al demo directamente con otro rol", () => {
    renderizarLogin();

    fireEvent.click(screen.getByRole("button", { name: /analista de lectura/i }));

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    expect(obtenerRolDemo()).toBe("ANALISTA_LECTURA");
  });
});
