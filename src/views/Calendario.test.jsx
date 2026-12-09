import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { screen, fireEvent, within } from "@testing-library/react";
import Calendario from "./Calendario";
import { renderVista, limpiarEntorno } from "../test/utilidades";
import { guardarColeccion } from "../demo/almacen";
import { api } from "../services/api";

// monta el calendario y espera a que termine la carga inicial (seed del demo)
const renderCalendario = async (opciones) => {
  renderVista(<Calendario />, opciones);
  await screen.findByText(/palmeiras/i);
};

// fila (article) del listado que corresponde a un rival
const filaDe = (rival) =>
  screen.getAllByRole("article").find((fila) => within(fila).queryByText(rival));

// partidos con la forma que entrega el backend cuando se sincronizan desde la fuente oficial:
// sin jornada, arbitro, clima, relevancia, resumen ni estadisticas
const partidosOficiales = () => {
  const base = {
    siglaRival: "RIV",
    rivalEscudo: "https://a.espncdn.com/i/teamlogos/soccer/500/1.png",
    torneo: "Campeonato Nacional",
    hora: "18:00",
    estadio: "Estadio Monumental David Arellano",
    ciudad: null,
    arbitro: null,
    jornada: null,
    clima: null,
    relevancia: null,
    resumen: null,
  };

  // llegan del mas antiguo al mas reciente (orden de insercion), no en el orden en que se muestran
  const anteriores = Array.from({ length: 30 }, (_, i) => ({
    ...base,
    id: `part-ofi-${i + 1}`,
    externalId: `espn-4018507${i + 10}`,
    tipo: "anterior",
    rival: `Rival ${i + 1}`,
    condicion: i % 2 ? "Visita" : "Local",
    fecha: `2026-${String(Math.floor(i / 3) + 1).padStart(2, "0")}-${String((i % 3) * 9 + 1).padStart(2, "0")}`,
    estado: "Finalizado",
    golesColoColo: 2,
    golesRival: 1,
    resultado: "Victoria",
  }));

  const proximos = [
    {
      ...base,
      id: "part-ofi-prox-2",
      externalId: "espn-401850902",
      tipo: "proximo",
      rival: "Huachipato",
      condicion: "Local",
      fecha: "2026-12-20",
      estado: "Programado",
    },
    {
      ...base,
      id: "part-ofi-prox-1",
      externalId: "espn-401850901",
      tipo: "proximo",
      rival: "Ñublense",
      condicion: "Visita",
      fecha: "2026-12-13",
      hora: "12:00",
      estadio: "Por confirmar",
      estado: "Horario por confirmar",
    },
  ];

  return [...anteriores, ...proximos];
};

describe("Módulo de Calendario de Partidos y Fixture (Pantalla 6)", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // prueba 1: renderizado inicial del calendario y proximo desafio
  it("renderiza correctamente la cabecera, el proximo encuentro oficial y los partidos programados", async () => {
    renderVista(<Calendario />);

    // titulo principal visible desde el primer momento, incluso mientras carga
    expect(
      screen.getByRole("heading", { level: 1, name: /calendario de partidos/i })
    ).toBeInTheDocument();

    // tarjeta destacada del proximo desafio oficial (llega desde el adaptador del demo)
    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: /próximo encuentro oficial \/\/ campeonato nacional/i,
      })
    ).toBeInTheDocument();

    // verificar presencia de rivales clave en la seccion de proximos
    expect(screen.getAllByText(/universidad católica/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/palmeiras/i)).toBeInTheDocument();
  });

  // prueba 2: alternancia de pestanas entre proximos, historial y todos
  it("permite alternar entre proximos partidos e historial de resultados", async () => {
    await renderCalendario();

    // inicialmente esta en proximos partidos
    expect(screen.getByText(/palmeiras/i)).toBeInTheDocument();

    // cambiar a historial de resultados
    fireEvent.click(screen.getByRole("button", { name: /historial de resultados/i }));

    // verificar que aparecen partidos anteriores y sus marcadores
    expect(screen.getAllByText(/universidad de chile/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/junior de barranquilla/i)).toBeInTheDocument();
    expect(screen.getByText(/cobresal/i)).toBeInTheDocument();
    expect(screen.queryByText(/palmeiras/i)).not.toBeInTheDocument();

    // cambiar a la pestana "Todos"
    fireEvent.click(screen.getByRole("button", { name: /^todos \(/i }));

    expect(screen.getAllByText(/universidad católica/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/universidad de chile/i).length).toBeGreaterThan(0);
  });

  // prueba 3: busqueda reactiva por nombre de rival
  it("filtra partidos en tiempo real al escribir en la barra de busqueda", async () => {
    await renderCalendario();

    const inputBusqueda = screen.getByLabelText(/buscar partido por rival o estadio/i);

    // buscar 'palmeiras'
    fireEvent.change(inputBusqueda, { target: { value: "Palmeiras" } });

    expect(screen.getByText(/palmeiras/i)).toBeInTheDocument();
    expect(screen.queryByText(/everton/i)).not.toBeInTheDocument();
  });

  // prueba 4: filtro secundario por competicion
  it("filtra los partidos por torneo seleccionado en el desplegable", async () => {
    await renderCalendario();

    const selectTorneo = screen.getByLabelText(/filtrar por torneo/i);

    // seleccionar copa libertadores
    fireEvent.change(selectTorneo, { target: { value: "Copa Libertadores" } });

    expect(screen.getByText(/palmeiras/i)).toBeInTheDocument();
    expect(screen.queryByText(/everton/i)).not.toBeInTheDocument();
  });

  // prueba 5: despliegue de ficha tecnica y estadisticas de un partido finalizado
  it("permite desplegar y ocultar la ficha tecnica con estadisticas de un partido finalizado", async () => {
    await renderCalendario();

    // ir a historial de resultados
    fireEvent.click(screen.getByRole("button", { name: /historial de resultados/i }));

    // hacer clic en 'Ver Ficha' del primer partido finalizado (Superclasico vs U. de Chile)
    const botonesFicha = screen.getAllByRole("button", { name: /ver ficha/i });
    fireEvent.click(botonesFicha[0]);

    // verificar despliegue de incidencias y estadisticas
    expect(screen.getByText(/incidencias y goleadores/i)).toBeInTheDocument();
    expect(screen.getByText(/estadísticas del partido/i)).toBeInTheDocument();
    expect(screen.getByText(/posesión/i)).toBeInTheDocument();
    expect(screen.getByText(/precisión de pases/i)).toBeInTheDocument();
    expect(screen.getByText(/j\. correa 34', c\. palacios 78'/i)).toBeInTheDocument();

    // ocultar ficha
    fireEvent.click(screen.getByRole("button", { name: /ocultar ficha/i }));

    expect(screen.queryByText(/incidencias y goleadores/i)).not.toBeInTheDocument();
  });

  // prueba 6: validacion del formulario al programar un nuevo partido
  it("bloquea el envio y muestra mensajes de error propios cuando los campos estan vacios o mal escritos", async () => {
    await renderCalendario();
    const enviar = vi.spyOn(api, "post");

    // abrir modal
    fireEvent.click(screen.getByRole("button", { name: /\+ programar partido/i }));

    // intentar enviar formulario vacio
    fireEvent.click(screen.getByRole("button", { name: /guardar encuentro/i }));

    // verificar presencia de mensajes de error de validacion
    expect(screen.getByText(/debes ingresar el nombre del club rival/i)).toBeInTheDocument();
    expect(screen.getByText(/debes seleccionar la fecha del partido/i)).toBeInTheDocument();
    expect(screen.getByText(/debes ingresar la hora de inicio/i)).toBeInTheDocument();

    // fecha y hora con formato invalido tampoco pasan (la api solo acepta AAAA-MM-DD y HH:MM)
    fireEvent.change(screen.getByLabelText(/club rival/i), { target: { value: "Ñublense" } });
    fireEvent.change(screen.getByLabelText(/fecha/i), { target: { value: "10/12/2026" } });
    fireEvent.change(screen.getByLabelText(/hora/i), { target: { value: "7pm" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar encuentro/i }));

    expect(screen.getByText(/la fecha debe tener el formato aaaa-mm-dd/i)).toBeInTheDocument();
    expect(screen.getByText(/la hora debe tener el formato hh:mm/i)).toBeInTheDocument();
    expect(enviar).not.toHaveBeenCalled();
  });

  // prueba 7: creacion y eliminacion inline de un partido programado (CRUD)
  it("permite programar un nuevo encuentro y posteriormente eliminarlo con confirmacion inline", async () => {
    await renderCalendario();

    // abrir modal
    fireEvent.click(screen.getByRole("button", { name: /\+ programar partido/i }));

    // completar campos
    fireEvent.change(screen.getByLabelText(/club rival/i), {
      target: { value: "Deportes La Serena" },
    });
    fireEvent.change(screen.getByLabelText(/fecha/i), {
      target: { value: "2026-12-10" },
    });
    fireEvent.change(screen.getByLabelText(/hora/i), {
      target: { value: "19:00" },
    });

    // guardar
    fireEvent.click(screen.getByRole("button", { name: /guardar encuentro/i }));

    // verificar mensaje de exito y presencia en el listado (el id lo genero la api)
    expect(
      await screen.findByText(/partido contra deportes la serena programado exitosamente/i)
    ).toBeInTheDocument();
    const filaNueva = filaDe("Deportes La Serena");
    expect(filaNueva).toBeDefined();
    // la sigla la completa la api y los datos que nadie ingreso no se inventan
    expect(within(filaNueva).getByText("DEP")).toBeInTheDocument();
    expect(filaNueva.textContent).not.toMatch(/undefined|null/);

    // eliminar el partido recien creado
    fireEvent.click(within(filaNueva).getByRole("button", { name: /eliminar/i }));

    // verificar confirmacion inline
    expect(
      screen.getByText(/¿confirmas la eliminación de este partido del fixture oficial\?/i)
    ).toBeInTheDocument();

    // confirmar eliminacion
    fireEvent.click(screen.getByRole("button", { name: /sí, eliminar/i }));

    // verificar mensaje de feedback de eliminacion y que ya no aparece como partido
    expect(
      await screen.findByText(/partido contra deportes la serena eliminado del calendario/i)
    ).toBeInTheDocument();
    expect(filaDe("Deportes La Serena")).toBeUndefined();
  });

  // prueba 8 (rbac): ocultar acciones de gestion si el rol no es ADMIN
  it("oculta programar y eliminar partidos y muestra modo consulta para roles no administradores", async () => {
    await renderCalendario({ rol: "CUERPO_TECNICO" });

    expect(
      screen.queryByRole("button", { name: /\+ programar partido/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();
    expect(screen.getByText(/modo consulta/i)).toBeInTheDocument();
  });

  // prueba 9 (rbac): el admin elimina cualquier partido proximo, nunca uno ya jugado
  it("permite al ADMIN eliminar cualquier partido proximo y cancelar la confirmacion", async () => {
    await renderCalendario();

    // los 4 proximos del demo tienen su boton eliminar
    expect(screen.getAllByRole("button", { name: /^eliminar$/i })).toHaveLength(4);

    // cancelar deja el partido en su lugar
    fireEvent.click(within(filaDe("Everton")).getByRole("button", { name: /^eliminar$/i }));
    fireEvent.click(screen.getByRole("button", { name: /cancelar/i }));
    expect(screen.queryByText(/¿confirmas la eliminación/i)).not.toBeInTheDocument();
    expect(filaDe("Everton")).toBeDefined();

    // confirmar lo quita del fixture
    fireEvent.click(within(filaDe("Everton")).getByRole("button", { name: /^eliminar$/i }));
    fireEvent.click(screen.getByRole("button", { name: /sí, eliminar/i }));
    expect(await screen.findByText(/partido contra everton eliminado del calendario/i)).toBeInTheDocument();
    expect(filaDe("Everton")).toBeUndefined();

    // en el historial no hay nada que eliminar
    fireEvent.click(screen.getByRole("button", { name: /historial de resultados/i }));
    expect(screen.queryByRole("button", { name: /^eliminar$/i })).not.toBeInTheDocument();
  });

  // prueba 10: datos oficiales (sin campos opcionales) y listas largas
  it("muestra partidos oficiales sin datos opcionales, con insignia, orden por fecha y boton ver mas", async () => {
    guardarColeccion("partidos", partidosOficiales());
    renderVista(<Calendario />);

    // el proximo encuentro es el de fecha mas cercana, aunque haya llegado despues en la lista
    expect(
      await screen.findByRole("heading", { level: 2, name: /próximo encuentro oficial/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText("Ñublense").length).toBe(2);
    expect(screen.getAllByText(/horario por confirmar/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/12:00/)).not.toBeInTheDocument();
    expect(screen.queryByText(/pronóstico/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/dato oficial/i).length).toBeGreaterThan(0);

    // historial: los mas recientes primero y solo la primera tanda
    fireEvent.click(screen.getByRole("button", { name: /historial de resultados \(30\)/i }));
    const filas = screen.getAllByRole("article");
    expect(filas).toHaveLength(12);
    expect(within(filas[0]).getByText("Rival 30")).toBeInTheDocument();
    expect(screen.queryByText("Rival 1")).not.toBeInTheDocument();

    // ningun dato vacio se cuela como texto
    expect(document.body.textContent).not.toMatch(/undefined|null|NaN/);

    // ficha de un partido sin resumen ni estadisticas: solo los datos que existen
    fireEvent.click(within(filas[0]).getByRole("button", { name: /ver ficha/i }));
    expect(screen.getByText(/ficha del encuentro/i)).toBeInTheDocument();
    expect(screen.getByText(/19 oct 2026/i)).toBeInTheDocument();
    expect(screen.queryByText(/incidencias y goleadores/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/estadísticas del partido/i)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/undefined|null|NaN/);

    // ver mas va sumando tandas hasta mostrar toda la temporada
    fireEvent.click(screen.getByRole("button", { name: /ver más \(18\)/i }));
    expect(screen.getAllByRole("article")).toHaveLength(24);
    fireEvent.click(screen.getByRole("button", { name: /ver más \(6\)/i }));
    expect(screen.getAllByRole("article")).toHaveLength(30);
    expect(screen.getByText("Rival 1")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /ver más/i })).not.toBeInTheDocument();
  });

  // prueba 11: estado de error de carga con reintento
  it("muestra el aviso de error con la cabecera visible y permite reintentar la carga", async () => {
    vi.spyOn(api, "get").mockRejectedValueOnce(Object.assign(new Error("Servicio no disponible."), { status: 503 }));
    renderVista(<Calendario />);

    const aviso = await screen.findByRole("alert");
    expect(within(aviso).getByText(/no se pudo cargar el calendario/i)).toBeInTheDocument();
    expect(within(aviso).getByText(/servicio no disponible/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: /calendario de partidos/i })).toBeInTheDocument();

    fireEvent.click(within(aviso).getByRole("button", { name: /reintentar/i }));

    expect(await screen.findByText(/palmeiras/i)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  // prueba 12: error de la api al guardar
  it("mantiene el formulario abierto y muestra el error de la api si no se pudo programar el partido", async () => {
    await renderCalendario();
    vi.spyOn(api, "post").mockRejectedValueOnce(Object.assign(new Error("No tienes permiso para realizar esta accion."), { status: 403 }));

    fireEvent.click(screen.getByRole("button", { name: /\+ programar partido/i }));
    fireEvent.change(screen.getByLabelText(/club rival/i), { target: { value: "Cobreloa" } });
    fireEvent.change(screen.getByLabelText(/fecha/i), { target: { value: "2026-12-12" } });
    fireEvent.change(screen.getByLabelText(/hora/i), { target: { value: "20:00" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar encuentro/i }));

    expect((await screen.findAllByText(/no tienes permiso para realizar esta accion/i)).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /guardar encuentro/i })).toBeInTheDocument();
    expect(filaDe("Cobreloa")).toBeUndefined();
  });
});
