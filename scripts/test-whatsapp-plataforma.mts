// test-whatsapp-plataforma.mts — Enlace de WhatsApp de la plataforma en la landing (Fase 13). No toca la base.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-whatsapp-plataforma.mts
import { enlaceWhatsappPlataforma, MENSAJE_WHATSAPP_PROSPECTO } from "@/lib/utils";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

const texto = encodeURIComponent(MENSAJE_WHATSAPP_PROSPECTO);
check("Sin variable → sin enlace", null, enlaceWhatsappPlataforma(undefined));
check("Variable vacía → sin enlace", null, enlaceWhatsappPlataforma(""));
check("Solo espacios → sin enlace", null, enlaceWhatsappPlataforma("   "));
check("Sin dígitos → sin enlace", null, enlaceWhatsappPlataforma("+ -"));
check("Con + → wa.me sin +", `https://wa.me/573001234567?text=${texto}`, enlaceWhatsappPlataforma("+573001234567"));
check("Con espacios y guiones → normalizado", `https://wa.me/573001234567?text=${texto}`, enlaceWhatsappPlataforma(" +57 300-123 4567 "));
check("Mensaje para prospectos", "Hola, vi Citas Rápidas y me interesa saber más sobre el servicio para mi negocio.", MENSAJE_WHATSAPP_PROSPECTO);

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}
