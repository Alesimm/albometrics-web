import { beforeEach, describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import Dashboard from "./Dashboard";
import { renderVista, limpiarEntorno } from "../test/utilidades";

describe("Dashboard", () => {
  beforeEach(() => {
    limpiarEntorno();
  });

  it("calcula los indicadores de la campaña desde la tabla del campeonato", async () => {
    renderVista(<Dashboard />);

    const campania = screen.getByRole("region", { name: "Campaña en el torneo" });
    expect(await within(campania).findByText("Puntos")).toBeInTheDocument();
    expect(within(campania).getByText("65")).toBeInTheDocument();
    expect(within(campania).getByText("1°")).toBeInTheDocument();
    expect(within(campania).getByText("64 / 33")).toBeInTheDocument();
    // 65 puntos de 90 posibles
    expect(within(campania).getByText("72%")).toBeInTheDocument();
  });

  it("muestra el ultimo partido jugado con su marcador y resultado", async () => {
    renderVista(<Dashboard />);

    const seccion = screen.getByRole("region", { name: "Último Partido" });
    expect(await within(seccion).findByRole("heading", { name: "Colo-Colo", level: 3 })).toBeInTheDocument();
    expect(within(seccion).getByRole("heading", { name: "Universidad de Chile", level: 3 })).toBeInTheDocument();

    const resultado = within(seccion).getByText("Victoria");
    expect(resultado.previousElementSibling).toHaveTextContent("2-1");
  });

  it("lista la tabla de posiciones con colo-colo resaltado", async () => {
    renderVista(<Dashboard />);

    const tabla = await screen.findByRole("table", { name: /tabla de posiciones/i });
    expect(within(tabla).getAllByRole("row")).toHaveLength(17);
    expect(within(tabla).getByRole("row", { current: true })).toHaveTextContent("Colo-Colo");
  });

  it("enlaza cada noticia a su fuente original en una pestaña nueva", async () => {
    renderVista(<Dashboard />);

    const seccion = screen.getByRole("region", { name: "Noticias del club" });
    const enlaces = await within(seccion).findAllByRole("link");
    expect(enlaces.length).toBeGreaterThan(0);
    for (const enlace of enlaces) {
      expect(enlace).toHaveAttribute("href", expect.stringMatching(/^https:\/\//));
      expect(enlace).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});
