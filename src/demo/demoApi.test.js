import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../services/api";
import { cambiarRolDemo, iniciarDemo } from "../data/authData";
import { limpiarEntorno } from "../test/utilidades";

// el adaptador del demo debe comportarse como el backend: mismas rutas, mismos permisos y mismos errores
describe("Adaptador del modo demo visual", () => {
  beforeEach(() => {
    limpiarEntorno();
    iniciarDemo("ADMIN");
  });

  it("responde las rutas de lectura con la misma forma que la api", async () => {
    const [jugadores, partidos, formaciones, tabla, noticias] = await Promise.all([
      api.get("/api/v1/jugadores"),
      api.get("/api/v1/partidos"),
      api.get("/api/v1/formaciones"),
      api.get("/api/v1/club/tabla"),
      api.get("/api/v1/club/noticias"),
    ]);

    expect(jugadores).toMatchObject({ ok: true });
    expect(jugadores.jugadores.length).toBeGreaterThan(0);
    expect(partidos.partidos.length).toBeGreaterThan(0);
    expect(formaciones.formaciones.length).toBeGreaterThan(0);
    expect(tabla.tabla.find((fila) => fila.esColoColo)).toBeDefined();
    expect(noticias.noticias[0]).toHaveProperty("enlace");
  });

  it("guarda los cambios solo en la pestaña y no altera las semillas", async () => {
    const { jugadores } = await api.get("/api/v1/jugadores");
    const { jugador } = await api.put(`/api/v1/jugadores/${jugadores[0].id}`, { ...jugadores[0], edad: 40 });
    expect(jugador.edad).toBe(40);

    limpiarEntorno();
    iniciarDemo("ADMIN");
    const despues = await api.get("/api/v1/jugadores");
    expect(despues.jugadores[0].edad).toBe(jugadores[0].edad);
  });

  it("aplica los permisos por rol igual que el backend", async () => {
    cambiarRolDemo("ANALISTA_LECTURA");
    const { jugadores } = await api.get("/api/v1/jugadores");

    await expect(api.delete(`/api/v1/jugadores/${jugadores[0].id}`)).rejects.toMatchObject({ status: 403 });
    await expect(api.get("/api/v1/medico")).rejects.toMatchObject({ status: 403 });
    await expect(api.get("/api/v1/usuarios")).rejects.toMatchObject({ status: 403 });
  });

  it("mantiene la privacidad de soporte: solo el admin ve todos los tickets", async () => {
    const todos = await api.get("/api/v1/soporte");
    expect(todos.tickets.length).toBeGreaterThan(0);

    cambiarRolDemo("CUERPO_TECNICO");
    expect((await api.get("/api/v1/soporte")).tickets).toHaveLength(0);
  });

  it("devuelve 404 para rutas que el demo no conoce", async () => {
    await expect(api.get("/api/v1/no-existe")).rejects.toMatchObject({ status: 404 });
  });
});
