// geometria compartida de los radares svg de la pantalla (lienzo de 320 x 320)

export const RADAR_CENTRO = 160;
export const RADAR_RADIO = 110;
export const NIVELES_RADAR = [0.25, 0.5, 0.75, 1.0];

// angulo del eje numero `indice` de un radar de `total` ejes (el primero apunta hacia arriba)
export const anguloEje = (indice, total) => (indice * 2 * Math.PI) / total - Math.PI / 2;

// punto ubicado sobre un eje a cierta distancia del centro
export const puntoRadar = (indice, total, radio) => {
  const angulo = anguloEje(indice, total);
  return {
    x: RADAR_CENTRO + radio * Math.cos(angulo),
    y: RADAR_CENTRO + radio * Math.sin(angulo),
  };
};

// recibe la distancia al centro de cada eje y devuelve el texto para el atributo points de un <polygon>
export const puntosPoligono = (radios) =>
  radios
    .map((radio, indice) => {
      const { x, y } = puntoRadar(indice, radios.length, radio);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
