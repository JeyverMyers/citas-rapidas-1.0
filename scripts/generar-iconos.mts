// Genera los íconos de la app desde lib/marca.ts. Uso: npx tsx scripts/generar-iconos.mts
// Volver a correrlo solo si cambia el logo; los archivos generados van al repo.
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { svgMarca } from "../lib/marca";

const LOSETA = { radio: 220, escala: 0.7 };
// Maskable: Android recorta hasta un círculo del 80 %; la marca queda dentro con margen.
const MASKABLE = { radio: 0, escala: 0.56 };
// iOS redondea las esquinas solo.
const APPLE = { radio: 0, escala: 0.66 };
const FAVICON = { radio: 220, escala: 0.78 };

const png = (svg: string, lado: number) => sharp(Buffer.from(svg), { density: 300 }).resize(lado, lado).png().toBuffer();

// ICO con PNG adentro (válido desde Windows Vista): cabecera de 6 bytes + 16 por imagen.
function ico(imagenes: { lado: number; datos: Buffer }[]): Buffer {
  const cabecera = Buffer.alloc(6 + 16 * imagenes.length);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(imagenes.length, 4);
  let desplazamiento = cabecera.length;
  imagenes.forEach(({ lado, datos }, i) => {
    const o = 6 + 16 * i;
    cabecera.writeUInt8(lado % 256, o);
    cabecera.writeUInt8(lado % 256, o + 1);
    cabecera.writeUInt16LE(1, o + 4);
    cabecera.writeUInt16LE(32, o + 6);
    cabecera.writeUInt32LE(datos.length, o + 8);
    cabecera.writeUInt32LE(desplazamiento, o + 12);
    desplazamiento += datos.length;
  });
  return Buffer.concat([cabecera, ...imagenes.map((i) => i.datos)]);
}

const loseta = svgMarca(LOSETA);
writeFileSync("app/icon.svg", loseta + "\n");
writeFileSync("public/brand/logo-cr.svg", svgMarca() + "\n");
writeFileSync("public/icons/icon-192.png", await png(loseta, 192));
writeFileSync("public/icons/icon-512.png", await png(loseta, 512));
writeFileSync("public/icons/icon-maskable.png", await png(svgMarca(MASKABLE), 512));
writeFileSync("public/icons/apple-icon.png", await png(svgMarca(APPLE), 180));
const fav = svgMarca(FAVICON);
writeFileSync("app/favicon.ico", ico([{ lado: 16, datos: await png(fav, 16) }, { lado: 32, datos: await png(fav, 32) }, { lado: 48, datos: await png(fav, 48) }]));
console.log("iconos OK");
