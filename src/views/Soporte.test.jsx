import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { screen, fireEvent, within } from "@testing-library/react";
import Soporte from "./Soporte";
import { api } from "../services/api";
import { renderVista, limpiarEntorno } from "../test/utilidades";

const TICKET_SEMILLA = /sincronización de velocidad punta en módulo de rendimiento/i;

// completa el formulario con datos validos y lo envia
const registrarTicket = (asunto, nombre = "Arturo Vidal") => {
  fireEvent.change(screen.getByLabelText(/nombre del solicitante/i), { target: { value: nombre } });
  fireEvent.change(screen.getByLabelText(/correo de contacto/i), { target: { value: "a.vidal@colocolo.cl" } });
  fireEvent.change(screen.getByLabelText(/asunto del requerimiento/i), { target: { value: asunto } });
  fireEvent.change(screen.getByLabelText(/descripción detallada/i), {
    target: { value: "Requiero la planilla comparativa de distancias recorridas en el clásico." },
  });
  fireEvent.click(screen.getByRole("button", { name: /registrar ticket en mesa de ayuda/i }));
};

// numero grande de una tarjeta de metricas, ubicada por su titulo
const valorMetrica = (titulo) => {
  const tarjeta = screen.getByText(titulo).parentElement.parentElement;
  return tarjeta.querySelector("p").textContent;
};

describe("Módulo de Soporte Técnico y Contacto (Pantalla 8)", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // prueba 1: renderizado inicial de cabecera, kpis y listado de tickets
  it("renderiza correctamente la cabecera, métricas de soporte y solicitudes iniciales", async () => {
    renderVista(<Soporte />);

    // titulo principal (visible desde el primer instante, antes de que lleguen los datos)
    expect(
      screen.getByRole("heading", { level: 1, name: /soporte técnico/i })
    ).toBeInTheDocument();

    // seccion de tickets registrados
    expect(
      screen.getByRole("heading", { level: 2, name: /historial de solicitudes/i })
    ).toBeInTheDocument();

    // tickets iniciales visibles (llegan desde el adaptador del demo)
    expect(await screen.findByText(TICKET_SEMILLA)).toBeInTheDocument();
    expect(screen.getByText(/jorge almirón/i)).toBeInTheDocument();

    // metricas calculadas sobre los 4 tickets que ve el administrador
    expect(valorMetrica(/tickets totales/i)).toBe("4");
    expect(valorMetrica(/casos resueltos/i)).toBe("1");
    expect(valorMetrica(/en gestión activa/i)).toBe("3");
  });

  // prueba 2: validacion de formulario sin atributos html prohibidos
  it("bloquea el envío y muestra errores de validación propios cuando los campos son inválidos", async () => {
    const crear = vi.spyOn(api, "post");
    renderVista(<Soporte />);
    await screen.findByText(TICKET_SEMILLA);

    // el nombre y el correo vienen precargados con los de la cuenta: se vacian para probar la validacion
    fireEvent.change(screen.getByLabelText(/nombre del solicitante/i), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText(/correo de contacto/i), { target: { value: "" } });

    const botonEnviar = screen.getByRole("button", {
      name: /registrar ticket en mesa de ayuda/i,
    });
    fireEvent.click(botonEnviar);

    // verificar mensajes de error personalizados
    expect(
      screen.getByText(/el nombre del solicitante es obligatorio/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/el correo de contacto es obligatorio/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/el asunto de la solicitud es obligatorio/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/la descripción del problema es obligatoria/i)
    ).toBeInTheDocument();

    // nada se envia a la api mientras el formulario sea invalido
    expect(crear).not.toHaveBeenCalled();
  });

  // prueba 3: validacion de formato de correo electronico
  it("valida el formato de correo electrónico mediante lógica JS propia", async () => {
    renderVista(<Soporte />);
    await screen.findByText(TICKET_SEMILLA);

    const inputNombre = screen.getByLabelText(/nombre del solicitante/i);
    const inputEmail = screen.getByLabelText(/correo de contacto/i);
    const inputAsunto = screen.getByLabelText(/asunto del requerimiento/i);
    const inputDesc = screen.getByLabelText(/descripción detallada/i);

    fireEvent.change(inputNombre, { target: { value: "Esteban Pavez" } });
    fireEvent.change(inputEmail, { target: { value: "correo-invalido-sin-arroba" } });
    fireEvent.change(inputAsunto, { target: { value: "Falla de sincronización" } });
    fireEvent.change(inputDesc, {
      target: { value: "Descripción detallada de la incidencia técnica ocurrida." },
    });

    const botonEnviar = screen.getByRole("button", {
      name: /registrar ticket en mesa de ayuda/i,
    });
    fireEvent.click(botonEnviar);

    expect(
      screen.getByText(/ingresa un formato de correo válido/i)
    ).toBeInTheDocument();
  });

  // prueba 4: creacion exitosa de un nuevo ticket
  it("permite registrar un nuevo ticket y muestra la confirmación de emisión en pantalla", async () => {
    renderVista(<Soporte />);
    await screen.findByText(TICKET_SEMILLA);

    registrarTicket("Solicitud de reporte físico post partido");

    // debe mostrar el banner de confirmacion con el ID
    expect(
      await screen.findByText(/generado con éxito/i)
    ).toBeInTheDocument();

    // debe aparecer en el historial (ademas del panel de confirmacion) y sumarse a las metricas
    expect(
      screen.getAllByText(/solicitud de reporte físico post partido/i).length
    ).toBeGreaterThanOrEqual(2);
    expect(valorMetrica(/tickets totales/i)).toBe("5");

    // el formulario queda listo para otra solicitud
    expect(screen.getByLabelText(/asunto del requerimiento/i)).toHaveValue("");
  });

  // prueba 5: filtrado reactivo de tickets por busqueda y estado
  it("permite buscar y filtrar tickets en tiempo real", async () => {
    renderVista(<Soporte />);
    await screen.findByText(TICKET_SEMILLA);

    const inputBusqueda = screen.getByLabelText(/buscar tickets de soporte/i);
    fireEvent.change(inputBusqueda, { target: { value: "velocidad punta" } });

    expect(screen.getByText(TICKET_SEMILLA)).toBeInTheDocument();
    expect(
      screen.queryByText(/habilitación de acceso analítico/i)
    ).not.toBeInTheDocument();

    // filtrar por estado sin texto de busqueda
    const selectEstado = screen.getByLabelText(/filtrar por estado/i);
    fireEvent.change(selectEstado, { target: { value: "Resuelto" } });
    fireEvent.change(inputBusqueda, { target: { value: "" } });

    expect(screen.getByText(TICKET_SEMILLA)).toBeInTheDocument();
    expect(
      screen.queryByText(/habilitación de acceso analítico/i)
    ).not.toBeInTheDocument();
  });

  // prueba 6: cambio de estado de ticket (resolver y reabrir)
  it("permite alternar el estado del ticket entre resuelto y en revisión", async () => {
    renderVista(<Soporte />);

    // de los 4 tickets iniciales solo uno esta resuelto
    const botonesMarcar = await screen.findAllByRole("button", { name: /marcar resuelto/i });
    expect(botonesMarcar).toHaveLength(3);
    fireEvent.click(botonesMarcar[0]);

    expect(
      await screen.findByText(/estado del ticket actualizado a "resuelto"/i)
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /marcar resuelto/i })).toHaveLength(2);
    expect(valorMetrica(/casos resueltos/i)).toBe("2");

    // reabrir un caso lo deja en revision
    fireEvent.click(screen.getAllByRole("button", { name: /reabrir caso/i })[0]);

    expect(
      await screen.findByText(/estado del ticket actualizado a "en revisión"/i)
    ).toBeInTheDocument();
    expect(valorMetrica(/casos resueltos/i)).toBe("1");
  });

  // prueba 7: eliminacion con confirmacion inline
  it("permite eliminar un ticket con confirmación inline sin invocar confirm()", async () => {
    const confirmarNativo = vi.spyOn(window, "confirm");
    renderVista(<Soporte />);

    const botonesEliminar = await screen.findAllByRole("button", { name: /^eliminar$/i });
    fireEvent.click(botonesEliminar[0]);

    // debe mostrar la confirmacion inline
    expect(
      screen.getByText(/¿eliminar ticket/i)
    ).toBeInTheDocument();

    const botonConfirmar = screen.getByRole("button", { name: /sí, eliminar/i });
    fireEvent.click(botonConfirmar);

    expect(
      await screen.findByText(/ticket eliminado del registro de soporte/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(TICKET_SEMILLA)).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^eliminar$/i })).toHaveLength(3);
    expect(confirmarNativo).not.toHaveBeenCalled();
  });

  // prueba 8 (rbac): analista de lectura puede crear tickets pero no gestionar estados ni eliminar
  it("permite crear tickets pero oculta acciones administrativas para ANALISTA_LECTURA", async () => {
    renderVista(<Soporte />, { rol: "ANALISTA_LECTURA" });

    // parte sin tickets: el estado vacio explica que solo vera sus propias solicitudes
    expect(await screen.findByText(/aún no has enviado solicitudes/i)).toBeInTheDocument();
    expect(screen.getByText(/aquí verás solo tus propias solicitudes/i)).toBeInTheDocument();
    expect(screen.getByText(/por privacidad no se muestran los tickets de otras personas/i)).toBeInTheDocument();

    // los tickets de ejemplo son de otras personas: no se muestran ni se cuentan
    expect(screen.queryByText(TICKET_SEMILLA)).not.toBeInTheDocument();
    expect(valorMetrica(/mis solicitudes/i)).toBe("0");

    expect(
      screen.getByRole("button", { name: /registrar ticket en mesa de ayuda/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /marcar resuelto/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^eliminar$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /restablecer demo/i })).not.toBeInTheDocument();
  });

  // prueba 9 (privacidad): cada rol ve solo los tickets que creo; el administrador los ve todos
  it("muestra a cada rol solo sus propios tickets y al ADMIN el historial completo", async () => {
    const analista = renderVista(<Soporte />, { rol: "ANALISTA_LECTURA" });
    await screen.findByText(/aún no has enviado solicitudes/i);

    registrarTicket("Consulta sobre exportación de métricas", "Ana Lectora");
    expect(await screen.findByText(/generado con éxito/i)).toBeInTheDocument();

    // su ticket aparece en el historial, sin controles de administracion, y sus metricas lo cuentan
    expect(screen.queryByText(/aún no has enviado solicitudes/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /consulta sobre exportación de métricas/i })).toBeInTheDocument();
    expect(valorMetrica(/mis solicitudes/i)).toBe("1");
    expect(screen.queryByRole("button", { name: /marcar resuelto/i })).not.toBeInTheDocument();
    analista.unmount();

    // otro rol no administrador no ve ese ticket
    const tecnico = renderVista(<Soporte />, { rol: "CUERPO_TECNICO" });
    expect(await screen.findByText(/aún no has enviado solicitudes/i)).toBeInTheDocument();
    expect(screen.queryByText(/consulta sobre exportación de métricas/i)).not.toBeInTheDocument();
    tecnico.unmount();

    // el administrador ve los de ejemplo y el del analista
    renderVista(<Soporte />, { rol: "ADMIN" });
    expect(await screen.findByText(/consulta sobre exportación de métricas/i)).toBeInTheDocument();
    expect(screen.getByText(TICKET_SEMILLA)).toBeInTheDocument();
    expect(valorMetrica(/tickets totales/i)).toBe("5");
  });

  // prueba 10: el formulario parte con los datos de la cuenta y la lista usa el ticket que devuelve la api
  it("precarga nombre y correo de la cuenta y muestra el ticket tal como lo devuelve la api", async () => {
    renderVista(<Soporte />);
    await screen.findByText(TICKET_SEMILLA);

    expect(screen.getByLabelText(/nombre del solicitante/i)).toHaveValue("Visitante Demo");
    expect(screen.getByLabelText(/correo de contacto/i)).toHaveValue("demo@albometrics.app");

    const crear = vi.spyOn(api, "post");
    fireEvent.change(screen.getByLabelText(/asunto del requerimiento/i), { target: { value: "Revisión de permisos de cuenta" } });
    fireEvent.change(screen.getByLabelText(/descripción detallada/i), {
      target: { value: "Necesito confirmar los permisos asignados a mi cuenta." },
    });
    fireEvent.click(screen.getByRole("button", { name: /registrar ticket en mesa de ayuda/i }));
    await screen.findByText(/generado con éxito/i);

    // solo viajan los campos del contrato: id, fecha, estado y respuesta los pone el servidor
    expect(crear).toHaveBeenCalledWith("/api/v1/soporte", {
      nombreSolicitante: "Visitante Demo",
      email: "demo@albometrics.app",
      departamento: "Cuerpo Técnico",
      categoria: "Incidencia Técnica",
      prioridad: "Media",
      asunto: "Revisión de permisos de cuenta",
      descripcion: "Necesito confirmar los permisos asignados a mi cuenta.",
    });

    // la tarjeta nueva trae el estado y la respuesta inicial que asigno la api
    const tarjeta = screen.getByRole("heading", { level: 3, name: /revisión de permisos de cuenta/i }).closest("article");
    expect(within(tarjeta).getByText("Abierto")).toBeInTheDocument();
    fireEvent.click(within(tarjeta).getByRole("button", { name: /ver respuesta técnica/i }));
    expect(within(tarjeta).getByText(/ticket recibido en cola de atención/i)).toBeInTheDocument();
  });

  // prueba 11: estado de error de carga con reintento, sin perder la cabecera
  it("muestra el estado de error con reintento cuando la api no responde", async () => {
    vi.spyOn(api, "get").mockRejectedValueOnce(Object.assign(new Error("Servicio de soporte no disponible."), { status: 500 }));
    renderVista(<Soporte />);

    expect(await screen.findByText(/no se pudieron cargar las solicitudes/i)).toBeInTheDocument();
    expect(screen.getByText(/servicio de soporte no disponible/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: /soporte técnico/i })).toBeInTheDocument();
    // sin datos no se inventan metricas
    expect(screen.queryByText(/tickets totales/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /reintentar/i }));

    expect(await screen.findByText(TICKET_SEMILLA)).toBeInTheDocument();
    expect(screen.queryByText(/no se pudieron cargar las solicitudes/i)).not.toBeInTheDocument();
  });

  // prueba 12: los errores de escritura se muestran inline y no alteran la lista
  it("muestra el mensaje del servidor cuando falla el cambio de estado o el registro", async () => {
    renderVista(<Soporte />);
    const botonesMarcar = await screen.findAllByRole("button", { name: /marcar resuelto/i });

    vi.spyOn(api, "patch").mockRejectedValueOnce(Object.assign(new Error("No se pudo conectar con el servidor."), { status: 0 }));
    fireEvent.click(botonesMarcar[0]);

    expect(await screen.findByText(/no se pudo conectar con el servidor/i)).toBeInTheDocument();
    expect(screen.queryByText(/estado del ticket actualizado/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /marcar resuelto/i })).toHaveLength(3);

    // un rechazo del backend al crear se muestra junto al boton y conserva lo escrito
    vi.spyOn(api, "post").mockRejectedValueOnce(Object.assign(new Error("El correo de contacto no es valido."), { status: 400 }));
    registrarTicket("Ticket que el servidor rechaza");

    expect(await screen.findByText(/el correo de contacto no es valido/i)).toBeInTheDocument();
    expect(screen.queryByText(/generado con éxito/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/asunto del requerimiento/i)).toHaveValue("Ticket que el servidor rechaza");
    expect(valorMetrica(/tickets totales/i)).toBe("4");
  });
});
