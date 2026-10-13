type Props = {
  nombre: string;
};

// Página pública de un negocio que no está operando (suscripción vencida sin gracia, pausado, etc.).
// No explica el motivo al visitante: es un asunto entre el negocio y la plataforma.
export function NegocioNoDisponible({ nombre }: Props) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#0F0F0F] px-6 text-center text-[#F4EDE1]">
      <h1 className="font-display text-4xl uppercase">{nombre}</h1>
      <p className="text-lg">Servicio temporalmente no disponible</p>
      <p className="max-w-md text-sm text-white/60">
        Por ahora no es posible reservar en línea. Comunícate directamente con el negocio o vuelve a intentarlo más
        tarde.
      </p>
    </main>
  );
}
