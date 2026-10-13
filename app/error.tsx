"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0F0F0F] px-6 text-center text-[#F4EDE1]">
      <h1 className="font-display text-4xl">No se pudo cargar</h1>
      <p className="max-w-md text-white/60">{error.message || "Revisa la base de datos y el archivo .env"}</p>
      <button className="rounded-md bg-[#C5A880] px-4 py-2 text-[#0F0F0F]" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
