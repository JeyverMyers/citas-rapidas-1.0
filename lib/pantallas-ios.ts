// D-135: pantallas de inicio (splash) de la PWA en iPhone. Safari no las arma solas desde el manifest:
// sin una imagen exacta para el tamaño del equipo, la app abre en blanco. Solo vertical (manifest: portrait).
// Medidas CSS y densidad de cada familia de iPhone; la imagen mide ancho×dpr por alto×dpr.
export type PantallaIos = { ancho: number; alto: number; dpr: number };

export const PANTALLAS_IOS: readonly PantallaIos[] = [
  { ancho: 440, alto: 956, dpr: 3 }, // 16 Pro Max
  { ancho: 402, alto: 874, dpr: 3 }, // 16 Pro
  { ancho: 430, alto: 932, dpr: 3 }, // 14 Pro Max, 15 Plus/Pro Max, 16 Plus
  { ancho: 393, alto: 852, dpr: 3 }, // 14 Pro, 15, 15 Pro, 16
  { ancho: 428, alto: 926, dpr: 3 }, // 12/13 Pro Max, 14 Plus
  { ancho: 390, alto: 844, dpr: 3 }, // 12, 13, 14
  { ancho: 375, alto: 812, dpr: 3 }, // X, XS, 11 Pro, 12/13 mini
  { ancho: 414, alto: 896, dpr: 3 }, // XS Max, 11 Pro Max
  { ancho: 414, alto: 896, dpr: 2 }, // XR, 11
  { ancho: 414, alto: 736, dpr: 3 }, // 6/7/8 Plus
  { ancho: 375, alto: 667, dpr: 2 }, // 6/7/8, SE 2.ª y 3.ª
  { ancho: 320, alto: 568, dpr: 2 }, // SE 1.ª
];

/** Nombre de la imagen en la URL: "1290x2796". */
export const nombrePantalla = (p: PantallaIos): string => `${p.ancho * p.dpr}x${p.alto * p.dpr}`;

/** Solo tamaños de la lista: la ruta no dibuja imágenes de cualquier tamaño que pida alguien. */
export function pantallaIos(nombre: string): PantallaIos | undefined {
  return PANTALLAS_IOS.find((p) => nombrePantalla(p) === nombre);
}

export const imagenesInicioIos = PANTALLAS_IOS.map((p) => ({
  url: `/splash/${nombrePantalla(p)}`,
  media: `(device-width: ${p.ancho}px) and (device-height: ${p.alto}px) and (-webkit-device-pixel-ratio: ${p.dpr}) and (orientation: portrait)`,
}));
