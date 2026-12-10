import { MessageCircle } from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard";
import { EncabezadoPagina } from "@/components/dashboard/panel-comun";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { panelButtonVariants } from "@/components/ui/panel/panel-button";
import { DIAS_DE_GRACIA } from "@/lib/suscripciones";
import { ANTICIPACION_MIN } from "@/lib/recordatorios";
import { enlaceWhatsappPlataforma } from "@/lib/utils";

// D-59 (primera versión): preguntas frecuentes + soporte por WhatsApp. Las guías con video quedan
// para después. Se ve también sin suscripción activa: es justo cuando más se necesita ayuda.
const MENSAJE_SOPORTE = "Hola, necesito ayuda con mi panel de Citas Rápidas.";

type Pregunta = { p: string; r: string };

function secciones(slug: string): { titulo: string; preguntas: Pregunta[] }[] {
  return [
    {
      titulo: "Empezar",
      preguntas: [
        {
          p: "¿Qué tengo que configurar primero?",
          r: "En este orden: tus servicios (nombre, duración y precio), tu equipo, y el horario en Configuración. Con eso tus clientes ya pueden reservar.",
        },
        {
          p: "¿Cómo reservan mis clientes?",
          r: `Desde tu página pública, que termina en /c/${slug}. Compártela en tu WhatsApp, en Instagram o en un código QR en el local. El cliente elige servicio, profesional y hora, sin crear cuenta.`,
        },
        {
          p: "¿Cómo cambio el logo, el color o la dirección?",
          r: "En Configuración. Los cambios se ven de inmediato en tu página pública.",
        },
      ],
    },
    {
      titulo: "Agenda y citas",
      preguntas: [
        {
          p: "¿Cómo confirmo, cancelo o marco que alguien no vino?",
          r: "En Agenda, toca la cita y cambia su estado. Las canceladas liberan la hora para que otro cliente la reserve.",
        },
        {
          p: "¿Pueden dos clientes reservar la misma hora?",
          r: "No. El sistema aparta la hora mientras el cliente termina de reservar y rechaza una segunda reserva en el mismo espacio.",
        },
        {
          p: "¿Mis clientes reciben un recordatorio?",
          r: `Sí: por WhatsApp, ${ANTICIPACION_MIN} minutos antes de la cita.`,
        },
      ],
    },
    {
      titulo: "Cuenta y pagos",
      preguntas: [
        {
          p: "¿Qué pasa si se vence mi suscripción?",
          r: `Tienes ${DIAS_DE_GRACIA} días de gracia en los que todo sigue funcionando. Después solo queda disponible la pantalla de pago hasta que renueves; tus datos no se borran.`,
        },
        {
          p: "¿Cómo pago?",
          r: "En Configuración → Suscripción y pagos. El pago se hace con Wompi y la suscripción se activa sola cuando se aprueba.",
        },
        {
          p: "Creo que alguien conoce mi contraseña, ¿qué hago?",
          r: "Cámbiala en Configuración → Seguridad. Al cambiarla se cierran las sesiones abiertas en otros equipos.",
        },
      ],
    },
  ];
}

export default async function AyudaPage() {
  const { negocio } = await getDashboardContext({ permitirSoloPago: true });
  const soporte = enlaceWhatsappPlataforma(undefined, MENSAJE_SOPORTE);

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Ayuda" descripcion="Respuestas rápidas sobre tu panel. Si no encuentras la tuya, escríbenos." />

      {secciones(negocio.slug).map((s) => (
        <PanelCard key={s.titulo} title={s.titulo}>
          <div className="divide-y divide-pd-border-subtle">
            {s.preguntas.map((q) => (
              <details key={q.p} className="group py-3 first:pt-0 last:pb-0">
                <summary className="cursor-pointer list-none rounded-pd text-sm font-medium text-pd-text-primary outline-none focus-visible:ring-2 focus-visible:ring-pd-accent [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {q.p}
                    <span aria-hidden="true" className="text-pd-text-secondary transition-transform group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-pd-text-secondary">{q.r}</p>
              </details>
            ))}
          </div>
        </PanelCard>
      ))}

      <PanelCard
        title="Hablar con soporte"
        description="Lunes a viernes, de 9:00 a. m. a 6:00 p. m. Te respondemos por WhatsApp."
        action={
          soporte && (
            <a href={soporte} target="_blank" rel="noopener noreferrer" className={panelButtonVariants({ variant: "primary" })}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Escribir a soporte
            </a>
          )
        }
      />
    </div>
  );
}
