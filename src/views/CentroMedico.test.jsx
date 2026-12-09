import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import RegistroMedicoForm from "../features/medico/RegistroMedicoForm";
import CentroMedico from "./CentroMedico";
import { api } from "../services/api";
import { renderVista, limpiarEntorno } from "../test/utilidades";

// plantel desordenado a proposito: el formulario debe ordenarlo por dorsal
const plantelPrueba = [
  { id: "jug-15", nombre: "Alexander Oroz", dorsal: 20, posicion: "Delantero" },
  { id: "jug-4", nombre: "Alan Saldivia", dorsal: 4, posicion: "Defensa" },
];

// plantel largo como el que llega sincronizado desde espn
const plantelLargo = Array.from({ length: 45 }, (_, i) => ({
  id: `jug-${i + 1}`,
  nombre: i === 22 ? "Arturo Vidal" : `Jugador ${i + 1}`,
  dorsal: 45 - i,
  posicion: "Mediocampista",
}));

// estado clinico de un jugador segun la api (en las pruebas responde el adaptador del demo)
const estadoDelJugador = async (id) => {
  const { jugadores } = await api.get("/api/v1/jugadores");
  return jugadores.find((j) => j.id === id)?.estado;
};

describe("Módulo de Centro Médico y Control de Lesiones (Pantalla 7)", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // prueba 1 (formulario): validacion y errores en campos vacios o invalidos
  it("muestra errores de validación y bloquea el guardado si los datos clínicos son inválidos", () => {
    const mockGuardar = vi.fn();
    render(<RegistroMedicoForm plantel={plantelPrueba} onGuardar={mockGuardar} onCancelar={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/diagnóstico clínico/i), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText(/días estimados/i), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /registrar lesión/i }));

    expect(screen.getByText(/el diagnóstico médico es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/los días de recuperación deben ser un número entero/i)).toBeInTheDocument();
    expect(mockGuardar).not.toHaveBeenCalled();
  });

  // prueba 2 (formulario): envio exitoso solo con los campos de la ficha que espera la api
  it("guarda correctamente y ejecuta el callback onGuardar con los datos clínicos válidos", () => {
    const mockGuardar = vi.fn();
    render(<RegistroMedicoForm plantel={plantelPrueba} onGuardar={mockGuardar} onCancelar={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/diagnóstico clínico/i), {
      target: { value: "Desgarro miofascial en bíceps femoral" },
    });
    fireEvent.change(screen.getByLabelText(/días estimados/i), { target: { value: "21" } });
    fireEvent.click(screen.getByRole("button", { name: /registrar lesión/i }));

    expect(mockGuardar).toHaveBeenCalledTimes(1);
    // el jugador por defecto es el de menor dorsal y no viajan nombre, dorsal ni posicion
    expect(mockGuardar.mock.calls[0][0]).toEqual({
      jugadorId: "jug-4",
      tipoLesion: "Muscular",
      diagnostico: "Desgarro miofascial en bíceps femoral",
      gravedad: "Moderada",
      fechaIngreso: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      diasRecuperacion: 21,
      diasRestantes: 21,
      fase: "Rehabilitación Kinésica",
      estado: "Baja Activa",
      medicoTratante: expect.any(String),
      observaciones: expect.any(String),
    });
  });

  // prueba 3 (formulario): evento de cancelacion
  it("ejecuta onCancelar al hacer clic en el botón Cancelar", () => {
    const mockCancelar = vi.fn();
    render(<RegistroMedicoForm plantel={plantelPrueba} onGuardar={vi.fn()} onCancelar={mockCancelar} />);

    fireEvent.click(screen.getByRole("button", { name: /cancelar/i }));

    expect(mockCancelar).toHaveBeenCalledTimes(1);
  });

  // prueba 4 (formulario): selector comodo con planteles largos
  it("ordena el selector por dorsal y permite filtrar un plantel de más de 40 jugadores", () => {
    const mockGuardar = vi.fn();
    render(<RegistroMedicoForm plantel={plantelLargo} onGuardar={mockGuardar} onCancelar={vi.fn()} />);

    const selector = screen.getByLabelText(/futbolista afectado/i);
    const opciones = within(selector).getAllByRole("option");
    expect(opciones).toHaveLength(45);
    expect(opciones[0]).toHaveTextContent(/^#1 /);
    expect(opciones[44]).toHaveTextContent(/^#45 /);

    // al filtrar queda solo la coincidencia y pasa a ser el jugador elegido
    fireEvent.change(screen.getByLabelText(/filtrar futbolistas/i), { target: { value: "vidal" } });
    const filtradas = within(selector).getAllByRole("option");
    expect(filtradas).toHaveLength(1);
    expect(filtradas[0]).toHaveTextContent("#23 Arturo Vidal (Mediocampista)");

    fireEvent.change(screen.getByLabelText(/diagnóstico clínico/i), { target: { value: "Esguince de tobillo" } });
    fireEvent.click(screen.getByRole("button", { name: /registrar lesión/i }));
    expect(mockGuardar).toHaveBeenCalledWith(expect.objectContaining({ jugadorId: "jug-23" }));
  });

  // prueba 5 (vista): cabecera, contadores y fichas cargadas desde la api
  it("renderiza correctamente la cabecera, contadores clínicos y las fichas médicas", async () => {
    renderVista(<CentroMedico />);

    expect(screen.getByRole("heading", { name: /centro médico/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/bajas activas/i)).toBeInTheDocument();
    expect(screen.getByText(/en reintegro deportivo/i)).toBeInTheDocument();
    expect(screen.getByText(/altas médicas concedidas/i)).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /cargando fichas médicas/i })).toBeInTheDocument();

    expect(await screen.findByText(/Alan Saldivia/i)).toBeInTheDocument();
    expect(screen.getByText(/Alexander Oroz/i)).toBeInTheDocument();
    expect(screen.queryByRole("status", { name: /cargando fichas médicas/i })).not.toBeInTheDocument();
  });

  // prueba 6 (vista): filtro por categoria de lesion
  it("filtra fichas médicas correctamente al seleccionar una categoría específica", async () => {
    renderVista(<CentroMedico />);
    await screen.findByText(/Alan Saldivia/i);

    fireEvent.click(screen.getByRole("button", { name: /^muscular$/i }));

    // debe mostrar la ficha muscular de saldivia pero no la ligamentosa de oroz
    expect(screen.getByText(/Alan Saldivia/i)).toBeInTheDocument();
    expect(screen.queryByText(/Alexander Oroz/i)).not.toBeInTheDocument();
  });

  // prueba 7 (vista): alta medica y sincronizacion del estado del jugador en el plantel
  it("permite otorgar el alta médica y actualiza el estado clínico del futbolista", async () => {
    renderVista(<CentroMedico />);

    const botonesAlta = await screen.findAllByRole("button", { name: /dar alta médica/i });
    expect(botonesAlta).toHaveLength(3);
    expect(await estadoDelJugador("jug-4")).toBe("En recuperación");

    // la primera ficha con alta pendiente es la de alan saldivia
    fireEvent.click(botonesAlta[0]);

    expect(await screen.findByText(/alta médica otorgada a alan saldivia/i)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /dar alta médica/i })).toHaveLength(2);
    expect(await estadoDelJugador("jug-4")).toBe("Disponible");
  });

  // prueba 8 (vista): confirmacion inline de archivado, sin ventanas del navegador
  it("despliega confirmación inline para archivar ficha médica sin usar confirm()", async () => {
    renderVista(<CentroMedico />);

    const botonesArchivar = await screen.findAllByRole("button", { name: /archivar/i });
    fireEvent.click(botonesArchivar[0]);

    expect(screen.getByText(/¿confirmar archivo de ficha médica de alan saldivia/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /sí, archivar/i }));

    expect(await screen.findByText(/ficha clínica de alan saldivia archivada correctamente/i)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /alan saldivia/i })).not.toBeInTheDocument();
    // sin su baja activa el jugador vuelve a estar disponible
    expect(await estadoDelJugador("jug-4")).toBe("Disponible");
  });

  // prueba 9 (rbac): cuerpo tecnico puede crear, dar alta y editar pero no archivar
  it("permite dar alta y editar pero oculta Archivar cuando el rol es CUERPO_TECNICO", async () => {
    renderVista(<CentroMedico />, { rol: "CUERPO_TECNICO" });
    await screen.findByText(/Alan Saldivia/i);

    expect(screen.getByRole("button", { name: /nuevo registro médico/i })).toBeEnabled();
    expect(screen.getAllByRole("button", { name: /dar alta médica/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: /editar/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /archivar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /restablecer demo/i })).not.toBeInTheDocument();
  });

  // prueba 10 (rbac): sin permiso la api responde 403 y la vista lo explica sin mostrar acciones
  it("muestra el aviso de permiso y ninguna acción cuando el rol es ANALISTA_LECTURA", async () => {
    renderVista(<CentroMedico />, { rol: "ANALISTA_LECTURA" });

    expect(await screen.findByRole("alert")).toHaveTextContent(/no tienes permiso/i);
    expect(screen.getByRole("heading", { name: /centro médico/i, level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /nuevo registro médico/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Alan Saldivia/i)).not.toBeInTheDocument();
  });

  // prueba 11 (vista): crear una ficha con el formulario; el servidor pone los datos del jugador
  it("registra una nueva ficha y deja al jugador en recuperación", async () => {
    renderVista(<CentroMedico />);
    await screen.findByText(/Alan Saldivia/i);
    expect(await estadoDelJugador("jug-1")).toBe("Disponible");

    fireEvent.click(screen.getByRole("button", { name: /nuevo registro médico/i }));
    fireEvent.change(screen.getByLabelText(/diagnóstico clínico/i), { target: { value: "Luxación de dedo meñique" } });
    fireEvent.click(screen.getByRole("button", { name: /registrar lesión/i }));

    // el primer jugador por dorsal es brayan cortes (#1)
    expect(await screen.findByText(/nuevo registro clínico ingresado para brayan cortés/i)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /nuevo registro de lesión/i })).not.toBeInTheDocument();
    expect(screen.getByText(/luxación de dedo meñique/i)).toBeInTheDocument();
    expect(await estadoDelJugador("jug-1")).toBe("En recuperación");
  });

  // prueba 12 (vista): editar una ficha existente
  it("edita una ficha y refleja el cambio en la lista", async () => {
    renderVista(<CentroMedico />);

    const botonesEditar = await screen.findAllByRole("button", { name: /editar/i });
    fireEvent.click(botonesEditar[0]);

    expect(screen.getByRole("heading", { name: /editar ficha clínica/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/futbolista afectado/i)).toHaveValue("jug-4");
    fireEvent.change(screen.getByLabelText(/diagnóstico clínico/i), { target: { value: "Desgarro en recto femoral" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar cambios/i }));

    expect(await screen.findByText(/ficha médica de alan saldivia actualizada correctamente/i)).toBeInTheDocument();
    expect(screen.getByText(/desgarro en recto femoral/i)).toBeInTheDocument();
  });

  // prueba 13 (vista): si la api no responde se avisa y se puede reintentar
  it("muestra el estado de error con reintento cuando la carga falla", async () => {
    const getReal = api.get;
    const espia = vi
      .spyOn(api, "get")
      .mockRejectedValue(Object.assign(new Error("No se pudo conectar con el servidor."), { status: 0 }));
    renderVista(<CentroMedico />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/el servidor no responde/i);
    expect(screen.getByRole("heading", { name: /centro médico/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /nuevo registro médico/i })).toBeDisabled();

    espia.mockImplementation(getReal);
    fireEvent.click(screen.getByRole("button", { name: /reintentar/i }));

    expect(await screen.findByText(/Alan Saldivia/i)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  // prueba 14 (vista): un error al guardar se muestra dentro del formulario y no se pierde lo escrito
  it("muestra el error del servidor dentro del formulario cuando falla el guardado", async () => {
    renderVista(<CentroMedico />);
    await screen.findByText(/Alan Saldivia/i);
    vi.spyOn(api, "post").mockRejectedValue(Object.assign(new Error("El diagnostico no es valido."), { status: 400 }));

    fireEvent.click(screen.getByRole("button", { name: /nuevo registro médico/i }));
    fireEvent.change(screen.getByLabelText(/diagnóstico clínico/i), { target: { value: "Fractura de clavícula" } });
    fireEvent.click(screen.getByRole("button", { name: /registrar lesión/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("El diagnostico no es valido.");
    expect(screen.getByLabelText(/diagnóstico clínico/i)).toHaveValue("Fractura de clavícula");
    await waitFor(() => expect(screen.getByRole("button", { name: /registrar lesión/i })).toBeEnabled());
  });
});
