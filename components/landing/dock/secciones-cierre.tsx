import Link from "next/link";
import { pildora } from "./secciones-producto";

const CREDENCIALES = ["SENA · ADSO", "Universidad de Córdoba", "Harvard CS50 · IA con Python"];

// Historia y credenciales del fundador, publicadas por decisión del usuario (2026-10-15).
export function SobreNosotros() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="scroll-mt-20 border-t border-dock-hairline bg-white py-20 md:py-28">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <h2 id="nosotros-titulo" className="max-w-[14ch] text-balance text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.09] text-dock-ink">
            Inspirado en la esquina de mi barrio.
          </h2>
          <div className="mt-10 flex items-center gap-4">
            <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-dock-lavender text-[18px] font-semibold text-dock-violet">
              JB
            </span>
            <span>
              <span className="block text-[17px] font-semibold text-dock-ink">Jeyver Ballesteros Aguas</span>
              <span className="text-[15px] text-dock-slate">Fundador · Lorica, Córdoba</span>
            </span>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2">
            {CREDENCIALES.map((c) => (
              <li key={c} className="rounded-[100px] border border-dock-hairline bg-dock-surface px-3.5 py-1.5 text-[14px] text-dock-ink">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-5 text-[17px] leading-[1.7] text-dock-slate">
          <p>
            <span className="text-dock-ink">Citas Rápidas no nació en Silicon Valley.</span> Nació viendo a mi barbero en
            Lorica perder tres citas en una tarde porque se le olvidó anotarlas en el cuaderno y el WhatsApp
            estaba lleno.
          </p>
          <p>
            Soy estudiante del SENA y de la Universidad de Córdoba, y estoy haciendo el curso de
            Inteligencia Artificial con Python de CS50, en Harvard. Quise juntar lo aprendido para resolver
            un problema real: que los negocios pequeños tengan tecnología de primer nivel sin pagar
            mensualidades de programas extranjeros pensados para otros mercados.
          </p>
          <p>
            El propósito es simple: ayudar a los negocios locales a manejar sus citas de forma profesional,
            rápida y confiable.
          </p>
          <blockquote className="mt-2 border-t border-dock-hairline pt-6 text-[22px] font-medium leading-snug text-dock-ink">
            “Si funciona en Lorica con datos móviles, funciona en cualquier parte.”
          </blockquote>
        </div>
      </div>
    </section>
  );
}

export function CtaFinal() {
  return (
    <section aria-labelledby="cta-titulo" className="px-4 py-20 md:px-8 md:py-28">
      <div
        className="mx-auto max-w-[1200px] overflow-hidden rounded-[16px] border border-dock-hairline px-6 py-16 text-center md:py-24"
        style={{ background: "linear-gradient(135deg, #faf9f7 0%, #faf9f7 40%, #c8dcf5 75%, #0068f9 130%)" }}
      >
        <h2 id="cta-titulo" className="mx-auto max-w-[18ch] text-balance text-[clamp(2.25rem,5.5vw,3.6rem)] font-semibold leading-[1.09] text-dock-ink">
          ¿Listo para no perder ni una cita más?
        </h2>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/negocios" className={`${pildora} w-full bg-dock-cobalt text-white hover:bg-dock-cobalt-deep sm:w-auto`}>
            Sacar cita
          </Link>
          <a href="#pide" className={`${pildora} w-full border border-dock-hairline bg-white text-dock-ink hover:border-dock-faint sm:w-auto`}>
            Soy negocio, quiero mi página
          </a>
        </div>
      </div>
    </section>
  );
}

const ENLACES = [
  ["/negocios", "Negocios"],
  ["/login", "Entrar al panel"],
  ["/privacidad", "Datos personales"],
  ["/terminos", "Términos"],
];

export function Pie() {
  return (
    <footer className="border-t border-dock-hairline bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="flex items-center gap-2.5 text-[15px] font-semibold text-dock-ink">
          <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-dock-ink text-[11px] font-bold text-white">
            CR
          </span>
          Citas Rápidas
        </p>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-dock-slate">
          {ENLACES.map(([href, texto]) => (
            <Link key={href} href={href} className="underline-offset-4 hover:text-dock-ink hover:underline">
              {texto}
            </Link>
          ))}
        </nav>
        <p className="text-[13px] text-dock-slate">© {new Date().getFullYear()} Citas Rápidas · Lorica, Córdoba</p>
      </div>
    </footer>
  );
}
