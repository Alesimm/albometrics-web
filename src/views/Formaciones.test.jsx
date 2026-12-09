import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import Formaciones from "./Formaciones";
import { renderVista, limpiarEntorno } from "../test/utilidades";
import { api } from "../services/api";
import { crearClienteConsultas } from "../services/consultas";
import { iniciarDemo } from "../data/authData";
import { guardarColeccion } from "../demo/almacen";
import { FORMACIONES_OFICIALES } from "../data/formacionesData";

// esquema personalizado de ejemplo (no oficial) para las pruebas de borrado
const ESQUEMA_CUSTOM = {
  ...FORMACIONES_OFICIALES[0],
  id: "form-prueba",
  nombre: "5-4-1 Cerrojo",
  descripcion: "Variante de prueba.",
  esOficial: false,
};

const leerFormaciones = async () => (await api.get("/api/v1/formaciones")).formaciones;

// espera a que la pizarra termine de cargar
const esperarPizarra = () => screen.findByText(/b\. cortés/i);

describe("Módulo de Pizarra Táctica y Formaciones (Pantalla 5)", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // prueba 1: renderizado inicial de la cancha, los 11 titulares y la bandeja inferior de suplentes
  it("renderiza correctamente la pizarra tactica con los 11 titulares y la bandeja horizontal de suplentes", async () => {
    renderVista(<Formaciones />);

    // titulo principal del modulo (visible tambien mientras carga)
    expect(screen.getByRole("heading", { level: 1, name: /pizarra táctica/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /cargando pizarra táctica/i })).toBeInTheDocument();

    // verificar presencia de jugadores titulares clave en la cancha
    expect(await esperarPizarra()).toBeInTheDocument();
    expect(screen.getByText(/a\. vidal/i)).toBeInTheDocument();
    expect(screen.getByText(/j\. correa/i)).toBeInTheDocument();

    // seccion de la cancha tactica con sus 11 fichas
    const cancha = screen.getByLabelText(/cancha táctica con posiciones de jugadores/i);
    expect(within(cancha).getAllByRole("button")).toHaveLength(11);

    // verificar presencia de la bandeja de suplentes debajo de la cancha
    expect(screen.getByText(/suplentes/i)).toBeInTheDocument();
    expect(screen.getByText(/f\. de paul/i)).toBeInTheDocument();
    expect(screen.getByText(/e\. amor/i)).toBeInTheDocument();
    expect(screen.getByText(/v\. pizarro/i)).toBeInTheDocument();
    expect(screen.getByText(/g\. paiva/i)).toBeInTheDocument();
  });

  // prueba 2: cambio interactivo entre esquemas tacticos
  it("permite alternar entre formaciones tacticas y actualiza el esquema activo", async () => {
    renderVista(<Formaciones />);
    await esperarPizarra();

    // verificar que inicia con 4-3-3 y sus parametros guardados
    expect(screen.getByText(/activo:/i)).toBeInTheDocument();
    expect(screen.getAllByText(/4-3-3 ofensivo/i).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/altura del bloque defensivo/i)).toHaveValue("75");

    // seleccionar esquema 4-2-3-1: cambian el activo y los parametros
    fireEvent.click(screen.getByRole("button", { name: /4-2-3-1/i }));
    expect(screen.getAllByText(/4-2-3-1 control/i).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/altura del bloque defensivo/i)).toHaveValue("55");

    // seleccionar esquema 3-5-2
    fireEvent.click(screen.getByRole("button", { name: /3-5-2/i }));
    expect(screen.getAllByText(/3-5-2 bloque alto/i).length).toBeGreaterThan(0);
  });

  // prueba 3: seleccion y sustitucion con error visible directamente en la bandeja de suplentes
  it("permite sustituir jugadores compatibles y muestra error directo en suplentes si se intenta cambio incompatible", async () => {
    renderVista(<Formaciones />);

    // paso a: seleccionar al arquero brayan cortes
    fireEvent.click(await esperarPizarra());

    // intentar sustituir al arquero con el delantero guillermo paiva
    const botonesSustituir = screen.getAllByRole("button", { name: /sustituir/i });
    fireEvent.click(botonesSustituir[3]);

    // el error debe ser visible inmediatamente en la zona de suplentes
    expect(
      screen.getByText(/no puedes colocar a un delantero en la posición de arquero/i)
    ).toBeInTheDocument();

    // paso b: sustituir al arquero cortes con el arquero suplente fernando de paul
    fireEvent.click(botonesSustituir[0]);

    // sustitucion exitosa: de paul entra a la cancha y cortes pasa a la banca
    expect(
      screen.getByText(/sustitución realizada: ingresó f\. de paul \(#30\) por b\. cortés/i)
    ).toBeInTheDocument();
    const cancha = screen.getByLabelText(/cancha táctica con posiciones de jugadores/i);
    expect(within(cancha).getByText(/f\. de paul/i)).toBeInTheDocument();
    expect(within(cancha).queryByText(/b\. cortés/i)).not.toBeInTheDocument();
  });

  // prueba 4: guardar configuracion hace PUT sobre la formacion activa
  it("permite guardar la configuracion tactica en la formacion activa y muestra feedback exitoso", async () => {
    renderVista(<Formaciones />);
    fireEvent.click(await esperarPizarra());

    // cambios sin guardar: un parametro y una sustitucion
    fireEvent.change(screen.getByLabelText(/altura del bloque defensivo/i), { target: { value: 30 } });
    fireEvent.click(screen.getAllByRole("button", { name: /sustituir/i })[0]);

    fireEvent.click(screen.getByRole("button", { name: /guardar configuración/i }));

    expect(
      await screen.findByText(/configuración táctica y parámetros del partido guardados correctamente/i)
    ).toBeInTheDocument();

    // lo guardado queda en la propia formacion (ya no hay configuracion aparte)
    const guardada = (await leerFormaciones()).find((f) => f.id === "4-3-3");
    expect(guardada.alturaBloque).toBe(30);
    expect(guardada.titulares[0].nombre).toBe("F. De Paul");
    expect(guardada.suplentes[0].nombre).toBe("B. Cortés");
    expect(localStorage.length).toBe(0);

    // la pizarra sigue mostrando lo guardado
    expect(screen.getByLabelText(/altura del bloque defensivo/i)).toHaveValue("30");
  });

  // prueba 5: modificacion interactiva de parametros tacticos con barras de porcentaje
  it("permite ajustar la altura de bloque y anchura mediante sliders de porcentaje", async () => {
    renderVista(<Formaciones />);
    await esperarPizarra();

    const sliderBloque = screen.getByLabelText(/altura del bloque defensivo/i);
    const sliderAnchura = screen.getByLabelText(/anchura del equipo/i);

    // cambiar altura de bloque a 30% (baja)
    fireEvent.change(sliderBloque, { target: { value: 30 } });
    expect(screen.getByText(/30%/i)).toBeInTheDocument();
    expect(screen.getByText(/baja \(repliegue bajo en área\)/i)).toBeInTheDocument();

    // cambiar anchura a 90% (alta)
    fireEvent.change(sliderAnchura, { target: { value: 90 } });
    expect(screen.getByText(/90%/i)).toBeInTheDocument();
    expect(screen.getByText(/amplio \(apertura máxima por bandas\)/i)).toBeInTheDocument();
  });

  // prueba 6: creacion de un nuevo esquema tactico personalizado (CRUD) con el id que entrega la api
  it("permite crear un nuevo esquema tactico personalizado y seleccionarlo", async () => {
    renderVista(<Formaciones />);
    await esperarPizarra();

    // abrir modal de nuevo esquema
    fireEvent.click(screen.getByRole("button", { name: /\+ nuevo esquema/i }));

    // el nombre es obligatorio: el error se muestra dentro del modal
    fireEvent.click(screen.getByRole("button", { name: /guardar esquema/i }));
    expect(screen.getByText(/debes ingresar un nombre/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/nombre del esquema/i), { target: { value: "4-1-4-1 Asfixiante" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar esquema/i }));

    // verificar que el nuevo esquema fue creado y se selecciono como activo
    expect(
      await screen.findByText(/nuevo esquema táctico "4-1-4-1 asfixiante" creado exitosamente/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /4-1-4-1/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // el id lo genera el servidor y el esquema nunca queda como oficial
    const creado = (await leerFormaciones()).at(-1);
    expect(creado.nombre).toBe("4-1-4-1 Asfixiante");
    expect(creado.id).toMatch(/^form-/);
    expect(creado.esOficial).toBe(false);
    expect(creado.titulares).toHaveLength(11);
  });

  // prueba 7: restriccion rbac para analista de lectura
  it("oculta botones de edicion y creacion cuando el rol es ANALISTA_LECTURA", async () => {
    guardarColeccion("formaciones", [...FORMACIONES_OFICIALES, ESQUEMA_CUSTOM]);
    renderVista(<Formaciones />, { rol: "ANALISTA_LECTURA" });
    await esperarPizarra();
    fireEvent.click(screen.getByRole("button", { name: /5-4-1/i }));

    expect(screen.queryByRole("button", { name: /\+ nuevo esquema/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /guardar configuración/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /editar nombre/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();
    expect(screen.getByText(/modo consulta/i)).toBeInTheDocument();
  });

  // prueba 8: CUERPO_TECNICO gestiona la tactica pero no borra; ADMIN borra solo esquemas no oficiales
  it("permite borrar esquemas no oficiales solo al ADMIN, con confirmacion inline", async () => {
    guardarColeccion("formaciones", [...FORMACIONES_OFICIALES, ESQUEMA_CUSTOM]);

    const vistaTecnico = renderVista(<Formaciones />, { rol: "CUERPO_TECNICO" });
    await esperarPizarra();
    fireEvent.click(screen.getByRole("button", { name: /5-4-1/i }));
    expect(screen.getByRole("button", { name: /guardar configuración/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /editar nombre/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();
    vistaTecnico.unmount();

    renderVista(<Formaciones />, { rol: "ADMIN" });
    await esperarPizarra();

    // los esquemas oficiales no se pueden borrar
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /5-4-1/i }));
    fireEvent.click(screen.getByRole("button", { name: /^eliminar$/i }));
    expect(screen.getByText(/de forma permanente/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /sí, eliminar/i }));

    expect(await screen.findByText(/esquema táctico personalizado eliminado/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /5-4-1/i })).not.toBeInTheDocument();
    // la pizarra vuelve sola al primer esquema que queda
    expect(screen.getByRole("button", { name: /4-3-3/i })).toHaveAttribute("aria-pressed", "true");
    expect(await leerFormaciones()).toHaveLength(4);
  });

  // prueba 9: flujo tactil completo en el orden inverso (primero el suplente, despues el titular)
  it("permite sustituir solo con toques eligiendo primero al suplente y luego al titular", async () => {
    renderVista(<Formaciones />);
    await esperarPizarra();

    // ayuda visible que explica el flujo sin arrastre
    expect(
      screen.getByText(/toca un titular y luego un suplente para sustituir/i)
    ).toBeInTheDocument();

    // tocar al suplente sin titular seleccionado lo deja elegido y guia el paso siguiente
    fireEvent.click(screen.getByText(/v\. pizarro/i));
    expect(screen.getByText(/entra v\. pizarro: toca en la cancha al titular que sale/i)).toBeInTheDocument();

    // un titular de otra demarcacion no se puede reemplazar
    fireEvent.click(screen.getByText(/j\. correa/i));
    expect(
      screen.getByText(/no puedes colocar a un mediocampo en la posición de delantero/i)
    ).toBeInTheDocument();

    // tocar a un titular compatible completa la sustitucion
    fireEvent.click(screen.getByText(/a\. vidal/i));
    expect(
      screen.getByText(/sustitución realizada: ingresó v\. pizarro \(#34\) por a\. vidal/i)
    ).toBeInTheDocument();

    const cancha = screen.getByLabelText(/cancha táctica con posiciones de jugadores/i);
    expect(within(cancha).getByText(/v\. pizarro/i)).toBeInTheDocument();
    expect(within(cancha).queryByText(/a\. vidal/i)).not.toBeInTheDocument();
  });

  // prueba 10: lista vacia (un admin pudo borrar todo) y creacion del primer esquema
  it("muestra un estado vacio claro y deja crear el primer esquema desde una plantilla", async () => {
    guardarColeccion("formaciones", []);
    renderVista(<Formaciones />);

    expect(await screen.findByText(/no hay esquemas tácticos registrados/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /guardar configuración/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/cancha táctica/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /crear primer esquema/i }));
    fireEvent.change(screen.getByLabelText(/nombre del esquema/i), { target: { value: "4-3-3 Renovado" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar esquema/i }));

    // la pizarra vuelve con los jugadores de la plantilla elegida
    expect(await esperarPizarra()).toBeInTheDocument();
    expect(screen.getAllByText(/4-3-3 renovado/i).length).toBeGreaterThan(0);
    expect(await leerFormaciones()).toHaveLength(1);
  });

  // prueba 11: sin permiso de edicion el estado vacio no ofrece crear
  it("no ofrece crear esquemas en el estado vacio cuando el rol solo consulta", async () => {
    guardarColeccion("formaciones", []);
    renderVista(<Formaciones />, { rol: "ANALISTA_LECTURA" });

    expect(await screen.findByText(/no hay esquemas tácticos registrados/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /crear primer esquema/i })).not.toBeInTheDocument();
  });

  // prueba 12: estado de error con reintento, sin perder la cabecera
  it("muestra el error de carga con la cabecera visible y permite reintentar", async () => {
    const getReal = api.get;
    vi.spyOn(api, "get").mockRejectedValueOnce(Object.assign(new Error("Fallo simulado del servidor."), { status: 500 }));
    renderVista(<Formaciones />);

    expect(await screen.findByText(/no se pudo cargar la pizarra táctica/i)).toBeInTheDocument();
    expect(screen.getByText(/fallo simulado del servidor/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: /pizarra táctica/i })).toBeInTheDocument();

    api.get.mockImplementation(getReal);
    fireEvent.click(screen.getByRole("button", { name: /reintentar/i }));
    expect(await esperarPizarra()).toBeInTheDocument();
  });

  // prueba 13: una recarga en segundo plano no pisa lo que el usuario aun no guarda
  it("conserva los cambios sin guardar cuando la cache se recarga en segundo plano", async () => {
    iniciarDemo("ADMIN");
    const cliente = crearClienteConsultas({ retry: false });
    render(
      <QueryClientProvider client={cliente}>
        <MemoryRouter>
          <Formaciones />
        </MemoryRouter>
      </QueryClientProvider>
    );
    await esperarPizarra();
    const slider = () => screen.getByLabelText(/altura del bloque defensivo/i);

    // sin cambios locales, lo que trae el servidor si se refleja en la pizarra
    guardarColeccion(
      "formaciones",
      FORMACIONES_OFICIALES.map((f) => (f.id === "4-3-3" ? { ...f, alturaBloque: 40 } : f))
    );
    await cliente.invalidateQueries();
    await waitFor(() => expect(slider()).toHaveValue("40"));

    // con cambios locales pendientes, la recarga no los pisa
    fireEvent.change(slider(), { target: { value: 12 } });
    guardarColeccion(
      "formaciones",
      FORMACIONES_OFICIALES.map((f) => (f.id === "4-3-3" ? { ...f, alturaBloque: 90, nombre: "4-3-3 Renombrado" } : f))
    );
    await cliente.invalidateQueries();

    await waitFor(() => expect(screen.getAllByText(/4-3-3 renombrado/i).length).toBeGreaterThan(0));
    expect(slider()).toHaveValue("12");
  });

  // prueba 14: datos reales incompletos (campos opcionales ausentes o null) no rompen la interfaz
  it("tolera formaciones sin descripcion, parametros ni datos opcionales de los jugadores", async () => {
    guardarColeccion("formaciones", [
      {
        id: "form-minima",
        nombre: "Esquema mínimo",
        descripcion: null,
        esOficial: false,
        alturaBloque: null,
        titulares: [{ id: "j-1", dorsal: 1, nombre: "Jugador Uno" }],
        suplentes: [{ id: "j-2", dorsal: 12, nombre: "Jugador Dos", media: null }],
      },
    ]);
    renderVista(<Formaciones />);

    expect(await screen.findByText(/jugador uno/i)).toBeInTheDocument();
    expect(screen.getByText(/jugador dos/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/altura del bloque defensivo/i)).toHaveValue("60");
    expect(document.body.textContent).not.toMatch(/undefined|null|NaN/);

    // seleccionar al titular muestra su ficha sin datos inventados
    fireEvent.click(screen.getByText(/jugador uno/i));
    expect(screen.getByText(/ficha activa/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/undefined|null|NaN/);
  });
});
