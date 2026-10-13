// test-wompi-signature.mts — Firmas de Wompi contra los ejemplos de su documentación (Fase 7.2)
// No usa las llaves reales, no toca la DB y no llama a Wompi.
//
// Uso:  npx tsx scripts/test-wompi-signature.mts
const mod = await import("../lib/wompi.ts");
const wompi = (mod.default ?? mod) as typeof import("../lib/wompi");

// Valores de ejemplo publicados en docs.wompi.co (no son secretos reales).
const DOC_INTEGRITY_SECRET = "prod_integrity_Z5mMke9x0k8gpErbDqwrJXMqsI6SFli6";
const DOC_EVENTS_SECRET = "prod_events_OcHnIzeBl5socpwByQ4hA52Em3USQ93Z";
const docEvent = {
  event: "transaction.updated",
  data: {
    transaction: {
      id: "1234-1610641025-49201",
      amount_in_cents: 4490000,
      reference: "MZQ3X2DE2SMX",
      currency: "COP",
      payment_method_type: "NEQUI",
      status: "APPROVED",
    },
  },
  environment: "prod",
  signature: {
    properties: ["transaction.id", "transaction.status", "transaction.amount_in_cents"],
    // SHA-256 de la cadena literal del "Paso 3" de la doc:
    // "1234-1610641025-49201APPROVED44900001530291411prod_events_OcHnIzeBl5socpwByQ4hA52Em3USQ93Z".
    // OJO: el checksum que la doc muestra para este ejemplo (3476DDA5...) NO es el SHA-256 de esa
    // cadena (verificado el 2026-10-13), así que no sirve como vector. La validación definitiva
    // del checksum se hace con un evento real de sandbox.
    checksum: "5A18EC5E8FDB7DF463E9F94774CBA8F583BA21BD04A09CEFF2EA68A4BC0AEFBE",
  },
  timestamp: 1530291411,
};

const results: { caso: string; ok: boolean }[] = [];
const expect = (caso: string, ok: boolean) => results.push({ caso, ok });
const throws = (fn: () => unknown) => {
  try {
    fn();
    return false;
  } catch {
    return true;
  }
};

// --- Firma de integridad ---
expect(
  "Integridad: coincide con el ejemplo de la documentación",
  wompi.buildIntegritySignature({
    reference: "sk8-438k4-xmxm392-sn2m",
    amountInCents: 2490000,
    currency: "COP",
    integritySecret: DOC_INTEGRITY_SECRET,
  }) === "37c8407747e595535433ef8f6a811d853cd943046624a0ec04662b17bbf33bf5",
);
expect(
  "Integridad: cambiar el monto cambia la firma",
  wompi.buildIntegritySignature({ reference: "r", amountInCents: 100, currency: "COP", integritySecret: "s" }) !==
    wompi.buildIntegritySignature({ reference: "r", amountInCents: 101, currency: "COP", integritySecret: "s" }),
);

// --- Checksum de eventos ---
const event = wompi.wompiEventSchema.parse(docEvent);
expect("Evento: coincide con el SHA-256 de la cadena del paso 3 de la doc", wompi.isValidEventChecksum(event, DOC_EVENTS_SECRET));
expect("Evento: secreto incorrecto → inválido", !wompi.isValidEventChecksum(event, "prod_events_otro"));
const tampered = wompi.wompiEventSchema.parse({
  ...docEvent,
  data: { transaction: { ...docEvent.data.transaction, amount_in_cents: 1 } },
});
expect("Evento: monto alterado → inválido", !wompi.isValidEventChecksum(tampered, DOC_EVENTS_SECRET));
const declinedAsApproved = wompi.wompiEventSchema.parse({
  ...docEvent,
  data: { transaction: { ...docEvent.data.transaction, status: "DECLINED" } },
});
expect("Evento: estado alterado → inválido", !wompi.isValidEventChecksum(declinedAsApproved, DOC_EVENTS_SECRET));
const missingProperty = wompi.wompiEventSchema.parse({
  ...docEvent,
  signature: { ...docEvent.signature, properties: ["transaction.id", "transaction.no_existe"] },
});
expect("Evento: propiedad inexistente → inválido", !wompi.isValidEventChecksum(missingProperty, DOC_EVENTS_SECRET));
expect("Evento: sin firma → rechazado por el schema", !wompi.wompiEventSchema.safeParse({ ...docEvent, signature: undefined }).success);

// --- Configuración: las llaves deben ser del ambiente declarado ---
const sandboxKeys = {
  WOMPI_ENV: "sandbox",
  WOMPI_PUBLIC_KEY: "pub_test_x",
  WOMPI_PRIVATE_KEY: "prv_test_x",
  WOMPI_INTEGRITY_SECRET: "test_integrity_x",
  WOMPI_EVENTS_SECRET: "test_events_x",
};
expect("Config: sandbox con llaves de sandbox → OK", wompi.getWompiConfig(sandboxKeys).apiBase === "https://sandbox.wompi.co/v1");
expect("Config: sandbox con llave pública de producción → error", throws(() => wompi.getWompiConfig({ ...sandboxKeys, WOMPI_PUBLIC_KEY: "pub_prod_x" })));
expect("Config: sandbox con secreto de eventos de producción → error", throws(() => wompi.getWompiConfig({ ...sandboxKeys, WOMPI_EVENTS_SECRET: "prod_events_x" })));
expect("Config: falta una variable → error", throws(() => wompi.getWompiConfig({ ...sandboxKeys, WOMPI_PRIVATE_KEY: "" })));
expect("Config: WOMPI_ENV desconocido → error", throws(() => wompi.getWompiConfig({ ...sandboxKeys, WOMPI_ENV: "staging" })));

// --- URL de retorno del checkout ---
const appUrl = (value: string | undefined) => wompi.getAppUrl({ NEXT_PUBLIC_APP_URL: value });
expect("URL: https pública → se usa el origen", appUrl("https://mi-tunel.ngrok-free.dev") === "https://mi-tunel.ngrok-free.dev");
expect("URL: espacios y barra final se limpian", appUrl("  https://mi-tunel.ngrok-free.dev/ ") === "https://mi-tunel.ngrok-free.dev");
expect("URL: localhost → error", throws(() => appUrl("http://localhost:3000")));
expect("URL: https://localhost → error", throws(() => appUrl("https://localhost:3000")));
expect("URL: http público → error", throws(() => appUrl("http://midominio.com")));
expect("URL: vacía → error", throws(() => appUrl("   ")));
expect("URL: texto que no es URL → error", throws(() => appUrl("midominio")));

console.table(results);
const failed = results.filter((r) => !r.ok);
console.log(failed.length === 0 ? `PRUEBA OK — ${results.length} casos` : `PRUEBA FALLIDA — ${failed.length} de ${results.length} casos`);
process.exitCode = failed.length === 0 ? 0 : 1;
