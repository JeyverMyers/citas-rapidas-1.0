import { MarcaCR } from "@/components/marca-cr";

// Animación al abrir la app instalada (PWA, APK o .exe): la loseta aparece y la C y la R se dibujan.
// Va en el HTML del servidor (sin esperar a React) y oculta; el script la muestra solo si la app corre
// instalada y una vez por sesión. No se quita del DOM antes de hidratar: React no la vuelve a pintar.
const SCRIPT = `(function(){var e=document.getElementById("bienvenida");if(!e)return;try{
var m=function(q){return window.matchMedia(q).matches};
var app=m("(display-mode: standalone)")||m("(display-mode: window-controls-overlay)")||navigator.standalone===true||document.referrer.indexOf("android-app://")===0;
if(!app||sessionStorage.getItem("cr-bienvenida"))return;sessionStorage.setItem("cr-bienvenida","1");
e.hidden=false;var listo=false;var fin=function(){if(listo)return;listo=true;e.classList.add("bienvenida-sale");setTimeout(function(){e.hidden=true},280)};
e.addEventListener("click",fin);setTimeout(fin,m("(prefers-reduced-motion: reduce)")?600:1500)}catch(_){e.hidden=true}})();`;

export function BienvenidaApp() {
  return (
    <>
      <div id="bienvenida" className="bienvenida" hidden suppressHydrationWarning role="presentation">
        <div className="bienvenida-loseta">
          <MarcaCR id="cr-bienvenida" className="h-[62%] w-[62%]" />
        </div>
        <p className="bienvenida-nombre">Citas Rápidas</p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
