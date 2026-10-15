import type { Metadata } from "next";
import Link from "next/link";
import { DocumentoLegal, type SeccionLegal } from "@/components/legal/documento-legal";
import { RESPONSABLE_PLATAFORMA as R, RUTA_PRIVACIDAD, RUTA_TERMINOS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Términos para negocios — Citas Rápidas",
  description: "Condiciones de uso de Citas Rápidas para los negocios que reciben reservas en la plataforma.",
  alternates: { canonical: RUTA_TERMINOS },
};

const enlace = "text-foreground underline underline-offset-4";

// D-47: términos para los negocios. Texto redactado sin asesoría legal: debe revisarlo un abogado.
const secciones: SeccionLegal[] = [
  {
    titulo: "El servicio",
    contenido: (
      <p>
        Citas Rápidas es un software para que barberías, salones de uñas, spas, estudios de tatuajes y negocios
        similares publiquen su página de reservas y administren su agenda, sus clientes y su equipo. Lo presta{" "}
        {R.nombre} ({R.identificacion}).
      </p>
    ),
  },
  {
    titulo: "Tu cuenta",
    contenido: (
      <p>
        Eres responsable de la información de tu negocio, de lo que publicas (servicios, precios, horarios,
        fotos) y de cuidar las contraseñas de tu cuenta y de tu equipo. Avísanos de inmediato si sospechas de un
        acceso indebido.
      </p>
    ),
  },
  {
    titulo: "Suscripción y pagos",
    contenido: (
      <p>
        El servicio se paga por periodos según el plan y el precio que ves en tu panel antes de pagar. Los pagos
        se procesan con Wompi. Si la suscripción vence sin renovarse, la página de reservas deja de recibir
        citas hasta que la renueves; tus datos se conservan.
      </p>
    ),
  },
  {
    titulo: "Los datos de tus clientes",
    contenido: (
      <>
        <p>
          Frente a la Ley 1581 de 2012, <strong>tu negocio es el responsable</strong> de los datos de tus
          clientes y Citas Rápidas es tu <strong>encargado</strong>: los tratamos solo para prestarte el servicio y
          no los usamos para otros fines ni los compartimos con otros negocios.
        </p>
        <ul>
          <li>La página de reservas pide la autorización de cada cliente, a nombre de tu negocio, y guarda la constancia.</li>
          <li>Si agregas clientes desde el panel, debes contar con su autorización.</li>
          <li>Debes atender las solicitudes de tus clientes sobre sus datos; te ayudamos con lo que esté en la plataforma.</li>
        </ul>
        <p>
          El detalle está en la{" "}
          <Link href={RUTA_PRIVACIDAD} className={enlace}>Política de tratamiento de datos</Link>.
        </p>
      </>
    ),
  },
  {
    titulo: "Uso aceptable",
    contenido: (
      <p>
        No puedes usar la plataforma para actividades ilegales, para enviar spam, para suplantar a otro negocio
        ni para intentar acceder a datos que no son tuyos. Podemos suspender cuentas que lo hagan.
      </p>
    ),
  },
  {
    titulo: "Disponibilidad y responsabilidad",
    contenido: (
      <p>
        Trabajamos para que el servicio esté disponible siempre, pero puede haber interrupciones por
        mantenimiento o por fallas de proveedores. No respondemos por la atención que tu negocio presta a sus
        clientes ni por las citas a las que un cliente no asista.
      </p>
    ),
  },
  {
    titulo: "Terminación",
    contenido: (
      <p>
        Puedes dejar de usar el servicio cuando quieras. Si lo pides, eliminamos los datos de tu negocio,
        salvo los que debamos conservar por ley (por ejemplo, los registros de pagos).
      </p>
    ),
  },
  {
    titulo: "Ley aplicable y contacto",
    contenido: (
      <p>
        Estos términos se rigen por las leyes de Colombia. Para cualquier duda escribe a{" "}
        <a href={`mailto:${R.correo}`} className={enlace}>{R.correo}</a>.
      </p>
    ),
  },
];

export default function TerminosPage() {
  return (
    <DocumentoLegal
      etiqueta="Para negocios"
      titulo="Términos del servicio"
      intro={<p>Las reglas para los negocios que usan Citas Rápidas: qué ofrecemos, cómo se paga y quién responde por los datos de los clientes.</p>}
      secciones={secciones}
    />
  );
}
