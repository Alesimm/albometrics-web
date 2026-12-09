import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { screen, fireEvent, within } from "@testing-library/react";
import Rendimiento from "./Rendimiento";
import { api } from "../services/api";
import { iniciarDemo } from "../data/authData";
import { renderVista, limpiarEntorno } from "../test/utilidades";

describe("Módulo de Rendimiento Individual (Pantalla 4)", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // helper: espera la carga del plantel y selecciona a un futbolista desde el catalogo
  const seleccionarFutbolistaDemo = async (nombre = /arturo vidal/i) => {
    const botonCatalogo = await screen.findByRole("button", { name: /catálogo/i });
    fireEvent.click(botonCatalogo);
    const opcion = screen.getByRole("button", { name: nombre });
    fireEvent.click(opcion);
  };

  // prueba 1: renderizado del estado skeleton inicial y posterior activacion del perfil con radar chart
  it("renderiza correctamente la vista de Analisis Individual y los 6 ejes del radar", async () => {
    renderVista(<Rendimiento />);

    // titulo principal del modulo (visible tambien mientras carga)
    expect(
      screen.getByRole("heading", { name: /análisis individual/i })
    ).toBeInTheDocument();

    // estado inicial: skeleton esperando asignacion
    expect(
      await screen.findByText(/ningún futbolista seleccionado/i)
    ).toBeInTheDocument();

    // seleccionar un futbolista del catalogo
    await seleccionarFutbolistaDemo(/arturo vidal/i);

    // grafico radial svg nativo de 6 ejes ahora activo
    const radar = screen.getByLabelText(/gráfico radial de estadísticas individuales/i);
    expect(radar).toBeInTheDocument();
    expect(radar.querySelectorAll("text")).toHaveLength(6);

    // secciones principales
    expect(screen.getByText(/estadísticas avanzadas/i)).toBeInTheDocument();
    expect(screen.getByText(/forma y rendimiento reciente/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /directrices y recomendaciones tácticas del cuerpo técnico/i,
      })
    ).toBeInTheDocument();
  });

  // prueba 2: cambio interactivo de jugador mediante el buscador / catalogo desplegable y actualizacion de datos
  it("permite seleccionar otro futbolista mediante el buscador/catalogo y actualiza los partidos recientes dinamicamente", async () => {
    renderVista(<Rendimiento />);

    // seleccionar brayan cortes en el catalogo
    await seleccionarFutbolistaDemo(/brayan cortés/i);

    // verificar que el perfil principal se actualice con brayan cortes
    expect(
      screen.getByRole("heading", { name: /brayan cortés/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/arquero/i).length).toBeGreaterThan(0);

    // verificar que las metricas especificas de arquero aparezcan en rendimiento reciente
    expect(screen.getAllByText(/atajadas/i).length).toBeGreaterThan(0);

    // el buscador filtra el catalogo y permite cambiar de futbolista
    fireEvent.change(screen.getByPlaceholderText(/buscar futbolista/i), {
      target: { value: "Vidal" },
    });
    expect(screen.queryByRole("button", { name: /brayan cortés/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /arturo vidal/i }));

    expect(
      screen.getByRole("heading", { name: /arturo vidal/i })
    ).toBeInTheDocument();
  });

  // prueba 3 (formulario): validacion de errores al intentar registrar directriz vacia
  it("muestra mensajes de error cuando se envia una directriz o recomendacion vacia", async () => {
    renderVista(<Rendimiento />);

    await seleccionarFutbolistaDemo(/arturo vidal/i);

    // abrir el formulario de nueva directriz
    const botonNueva = screen.getByRole("button", {
      name: /\+ nueva directriz táctica/i,
    });
    fireEvent.click(botonNueva);

    const botonGuardar = screen.getByRole("button", {
      name: /guardar directriz/i,
    });
    fireEvent.click(botonGuardar);

    // verificar mensaje de error condicional en pantalla
    expect(
      screen.getByText(/la directriz o recomendación táctica no puede estar vacía/i)
    ).toBeInTheDocument();
  });

  // prueba 4 (formulario): creacion exitosa de una directriz tactica
  it("permite registrar una nueva directriz para el futbolista y muestra feedback inline", async () => {
    renderVista(<Rendimiento />);

    await seleccionarFutbolistaDemo(/arturo vidal/i);

    const botonNueva = screen.getByRole("button", {
      name: /\+ nueva directriz táctica/i,
    });
    fireEvent.click(botonNueva);

    const inputIndicacion = screen.getByLabelText(
      /directriz o recomendación táctica/i
    );
    const botonGuardar = screen.getByRole("button", {
      name: /guardar directriz/i,
    });

    fireEvent.change(inputIndicacion, {
      target: { value: "Ajustar basculaciones defensivas ante balon detenido." },
    });
    fireEvent.click(botonGuardar);

    // verificar mensaje de feedback
    expect(
      await screen.findByText(/directriz táctica registrada/i)
    ).toBeInTheDocument();

    // verificar que la directriz aparezca en pantalla y que el formulario se cierre
    expect(
      screen.getByText(/ajustar basculaciones defensivas ante balon detenido/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /guardar directriz/i })
    ).not.toBeInTheDocument();
  });

  // prueba 5 (admin crud): edicion de directriz existente
  it("permite editar una directriz existente y actualizar su contenido", async () => {
    renderVista(<Rendimiento />);

    await seleccionarFutbolistaDemo(/arturo vidal/i);

    // buscar los botones de editar existentes en las directrices precargadas
    const botonesEditar = screen.getAllByRole("button", { name: /editar/i });
    expect(botonesEditar.length).toBeGreaterThan(0);

    fireEvent.click(botonesEditar[0]);

    // el formulario debe abrirse en modo edicion con el boton Actualizar Directriz
    const botonActualizar = screen.getByRole("button", {
      name: /actualizar directriz/i,
    });
    expect(botonActualizar).toBeInTheDocument();

    const inputIndicacion = screen.getByLabelText(
      /directriz o recomendación táctica/i
    );
    fireEvent.change(inputIndicacion, {
      target: { value: "Directriz actualizada para el microciclo semanal." },
    });

    fireEvent.click(botonActualizar);

    // verificar feedback y contenido actualizado (el formulario ya se cerro)
    expect(
      await screen.findByText(/directriz táctica actualizada correctamente/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/directriz actualizada para el microciclo semanal/i)
    ).toBeInTheDocument();
  });

  // prueba 6 (admin crud): eliminacion discreta con confirmacion inline
  it("permite eliminar una directriz con confirmacion inline sin usar confirm()", async () => {
    renderVista(<Rendimiento />);

    await seleccionarFutbolistaDemo(/arturo vidal/i);

    const botonesEliminar = screen.getAllByRole("button", { name: /eliminar/i });
    expect(botonesEliminar.length).toBeGreaterThan(0);

    // clic en eliminar despliega confirmacion inline discreta
    fireEvent.click(botonesEliminar[0]);

    expect(screen.getByText(/¿eliminar directriz\?/i)).toBeInTheDocument();

    const botonConfirmarSi = screen.getByRole("button", { name: /^sí$/i });
    fireEvent.click(botonConfirmarSi);

    // feedback de eliminacion y una directriz menos en la lista
    expect(
      await screen.findByText(/directriz táctica eliminada/i)
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /eliminar/i })).toHaveLength(
      botonesEliminar.length - 1
    );
  });

  // prueba 7: visualizacion correcta de partidos no disputados sin calificacion ficticia
  it("muestra el estado de sin participacion para futbolistas que no jugaron un cotejo", async () => {
    renderVista(<Rendimiento />);

    // seleccionar fernando de paul directamente desde el catalogo
    await seleccionarFutbolistaDemo(/fernando de paul/i);

    // verificar presencia de etiqueta 'sin participacion' para los partidos en banca
    expect(
      screen.getAllByText(/sin participación/i).length
    ).toBeGreaterThan(0);
  });

  // prueba 8: restriccion rbac en rendimiento para analista de lectura
  it("oculta los controles de crear, editar y eliminar directrices para el rol ANALISTA_LECTURA", async () => {
    renderVista(<Rendimiento />, { rol: "ANALISTA_LECTURA" });
    await seleccionarFutbolistaDemo(/arturo vidal/i);

    // las directrices se pueden leer, pero sin acciones
    expect(screen.getByText(/sostener presión alta en campo rival/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /\+ nueva directriz táctica/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();
  });

  // prueba 9: el cuerpo tecnico tambien gestiona directrices
  it("permite al rol CUERPO_TECNICO crear y editar directrices", async () => {
    renderVista(<Rendimiento />, { rol: "CUERPO_TECNICO" });
    await seleccionarFutbolistaDemo(/arturo vidal/i);

    expect(
      screen.getByRole("button", { name: /\+ nueva directriz táctica/i })
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /editar/i }).length).toBeGreaterThan(0);
  });

  // prueba 10: jugador sin directrices -> estado vacio claro e invitacion a crear la primera
  it("muestra un estado vacio para un jugador sin directrices e invita a crear la primera", async () => {
    renderVista(<Rendimiento />);
    await seleccionarFutbolistaDemo(/erick wiemberg/i);

    expect(
      screen.getByText(/aún no hay directrices para este jugador/i)
    ).toBeInTheDocument();
    // ya no se generan directrices por defecto
    expect(screen.queryByRole("button", { name: /^editar$/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /crear la primera directriz/i }));
    fireEvent.change(screen.getByLabelText(/directriz o recomendación táctica/i), {
      target: { value: "Cerrar la banda izquierda en transiciones defensivas." },
    });
    fireEvent.click(screen.getByRole("button", { name: /guardar directriz/i }));

    expect(
      await screen.findByText(/directriz táctica registrada para erick wiemberg/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/cerrar la banda izquierda en transiciones defensivas/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/aún no hay directrices para este jugador/i)
    ).not.toBeInTheDocument();
  });

  // prueba 11: el analista ve el estado vacio sin la invitacion a crear
  it("no ofrece crear la primera directriz al rol ANALISTA_LECTURA", async () => {
    renderVista(<Rendimiento />, { rol: "ANALISTA_LECTURA" });
    await seleccionarFutbolistaDemo(/erick wiemberg/i);

    expect(
      screen.getByText(/aún no hay directrices para este jugador/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /crear la primera directriz/i })
    ).not.toBeInTheDocument();
  });

  // prueba 12: jugador que no existe en las tablas locales de muestra (como los sincronizados desde espn)
  it("muestra radar generico y estados vacios sobrios para un jugador sin datos de muestra", async () => {
    iniciarDemo("ADMIN");
    await api.post("/api/v1/jugadores", {
      nombre: "Jugador Sincronizado",
      dorsal: 77,
      posicion: "Defensa",
      edad: 20,
      altura: "N/D",
      pie: "Derecho",
      rol: "Reserva",
      estado: "Disponible",
      partidos: 0,
    });

    const { container } = renderVista(<Rendimiento />);
    await seleccionarFutbolistaDemo(/jugador sincronizado/i);

    // el radar usa el calculo generico por posicion
    const radar = screen.getByLabelText(/gráfico radial de estadísticas individuales/i);
    expect(radar.querySelectorAll("circle")).toHaveLength(6);
    expect(within(radar).getByText(/resistencia/i)).toBeInTheDocument();

    // sin partidos ni directrices: estados vacios, nada inventado
    expect(screen.getByText(/sin partidos registrados/i)).toBeInTheDocument();
    expect(
      screen.getByText(/aún no hay directrices para este jugador/i)
    ).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/undefined|null|NaN/);
  });

  // prueba 13: jugador titular sin partidos de muestra propios -> calculo generico por posicion
  it("calcula los partidos recientes por posicion cuando el jugador no tiene partidos de muestra", async () => {
    renderVista(<Rendimiento />);
    await seleccionarFutbolistaDemo(/esteban pavez/i);

    expect(screen.getAllByText(/pases acertados/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/sin partidos registrados/i)).not.toBeInTheDocument();
  });

  // prueba 14: si la api falla se muestra el error con reintento, sin datos de relleno
  it("muestra el estado de error y permite reintentar la carga del plantel", async () => {
    vi.spyOn(api, "get").mockRejectedValueOnce(
      Object.assign(new Error("Servicio no disponible."), { status: 500 })
    );

    renderVista(<Rendimiento />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/servicio no disponible/i);
    expect(
      screen.getByRole("heading", { level: 1, name: /análisis individual/i })
    ).toBeInTheDocument();
    expect(screen.queryByText(/ningún futbolista seleccionado/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /reintentar/i }));

    expect(
      await screen.findByText(/ningún futbolista seleccionado/i)
    ).toBeInTheDocument();
  });
});
