import type { Metadata } from "next";
import { DocumentoLegal, type SeccionLegal } from "@/components/legal/documento-legal";
import { RESPONSABLE_PLATAFORMA as R, RUTA_PRIVACIDAD } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Política de tratamiento de datos — Citas Rápidas",
  description: "Cómo Citas Rápidas y los negocios que la usan tratan tus datos personales (Ley 1581 de 2012).",
  alternates: { canonical: RUTA_PRIVACIDAD },
};

const correo = <a href={`mailto:${R.correo}`} className="text-foreground underline underline-offset-4">{R.correo}</a>;

// D-47: política exigida por la Ley 1581 de 2012 y el Decreto 1377 de 2013 (compilado en el 1074 de 2015).
// Texto redactado sin asesoría legal: debe revisarlo un abogado. Al cambiarlo, subir POLITICA_DATOS_VERSION.
const secciones: SeccionLegal[] = [
  {
    titulo: "Quién trata tus datos",
    contenido: (
      <>
        <p>
          <strong>Responsable de la plataforma:</strong> {R.nombre}, identificado con {R.identificacion},
          domicilio {R.direccion}, {R.ciudad}. Correo: {correo}.
        </p>
        <p>
          Cuando reservas una cita, el <strong>negocio donde reservas</strong> (barbería, salón, spa, estudio) es
          el responsable de tus datos y Citas Rápidas actúa como <strong>encargado</strong>: los guarda y los
          procesa por cuenta del negocio. Cuando un negocio nos escribe o abre una cuenta, Citas Rápidas es el
          responsable.
        </p>
      </>
    ),
  },
  {
    titulo: "Qué datos recolectamos",
    contenido: (
      <ul>
        <li><strong>Al reservar:</strong> nombre, número de WhatsApp, servicio, profesional, fecha y hora.</li>
        <li><strong>En el formulario de contacto:</strong> nombre, nombre y tipo de negocio, WhatsApp y el mensaje que escribas.</li>
        <li><strong>Cuentas de negocios:</strong> nombre, correo, datos del negocio y los pagos de la suscripción.</li>
        <li><strong>Datos técnicos:</strong> la dirección IP, guardada por poco tiempo para limitar abusos.</li>
      </ul>
    ),
  },
  {
    titulo: "Para qué los usamos",
    contenido: (
      <ul>
        <li>Agendar, confirmar, recordar, reprogramar o cancelar tu cita, incluso por WhatsApp.</li>
        <li>Que el negocio lleve el historial de sus clientes y sus visitas.</li>
        <li>Responder a quien pide información sobre la plataforma.</li>
        <li>Cobrar y administrar las suscripciones de los negocios.</li>
        <li>Proteger el servicio contra fraudes, spam y accesos indebidos.</li>
      </ul>
    ),
  },
  {
    titulo: "Tus derechos",
    contenido: (
      <>
        <p>Como titular de los datos (artículo 8 de la Ley 1581 de 2012) puedes:</p>
        <ul>
          <li>Conocer, actualizar y rectificar tus datos.</li>
          <li>Pedir prueba de la autorización que diste.</li>
          <li>Saber qué uso se les ha dado.</li>
          <li>Revocar la autorización o pedir que se borren, cuando no exista un deber legal de conservarlos.</li>
          <li>Acceder gratis a tus datos.</li>
          <li>Presentar quejas ante la Superintendencia de Industria y Comercio (SIC).</li>
        </ul>
      </>
    ),
  },
  {
    titulo: "Cómo ejercerlos",
    contenido: (
      <>
        <p>
          Escribe a {correo} con tu nombre, tu número de WhatsApp y lo que necesitas. Si tu solicitud es sobre
          una reserva, puedes dirigirte también al negocio. Respondemos las <strong>consultas</strong> en máximo 10
          días hábiles (prorrogables 5) y los <strong>reclamos</strong> en máximo 15 días hábiles (prorrogables 8),
          como dispone la ley.
        </p>
        <p>Antes de acudir a la SIC debes haber presentado tu reclamo ante nosotros o ante el negocio.</p>
      </>
    ),
  },
  {
    titulo: "Con quién los compartimos",
    contenido: (
      <p>
        No vendemos tus datos. Los procesan, por cuenta nuestra y con medidas de seguridad, proveedores
        tecnológicos que pueden estar fuera de Colombia: el alojamiento de la aplicación (Railway, Estados
        Unidos), la base de datos (Supabase, Estados Unidos) y la pasarela de pagos de los negocios (Wompi,
        Colombia). Los datos de una reserva solo los ve el negocio donde reservaste.
      </p>
    ),
  },
  {
    titulo: "Datos sensibles y menores de edad",
    contenido: (
      <p>
        No pedimos datos sensibles (salud, origen, creencias, biometría). La plataforma no está dirigida a menores
        de edad; si reservas por un menor, declaras actuar como su representante.
      </p>
    ),
  },
  {
    titulo: "Seguridad y conservación",
    contenido: (
      <p>
        Usamos conexiones cifradas, acceso restringido por negocio y controles contra abusos. Conservamos los
        datos mientras el negocio use la plataforma o mientras sean necesarios para las finalidades descritas y
        las obligaciones legales; después se eliminan.
      </p>
    ),
  },
  {
    titulo: "Cambios a esta política",
    contenido: (
      <p>
        Si cambia de forma sustancial, lo anunciaremos en esta página con una nueva fecha de versión. Cada
        autorización queda registrada con la versión que aceptaste.
      </p>
    ),
  },
];

export default function PrivacidadPage() {
  return (
    <DocumentoLegal
      etiqueta="Ley 1581 de 2012"
      titulo="Política de tratamiento de datos"
      intro={<p>Qué datos personales se recogen en Citas Rápidas, para qué, quién responde por ellos y cómo puedes conocerlos, corregirlos o pedir que se borren.</p>}
      secciones={secciones}
    />
  );
}
