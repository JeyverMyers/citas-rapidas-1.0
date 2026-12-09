// D-138: app de escritorio (Windows). Abre la versión en línea en su propia ventana; el modo sin conexión
// lo da el mismo service worker de la PWA (D-136). Un solo código: cada deploy de Vercel la actualiza.
const { app, BrowserWindow, shell } = require("electron");

const APP_URL = "https://citas-rapidas-1-0.vercel.app";
const ORIGEN = new URL(APP_URL).origin;

// Enlaces de otros sitios (WhatsApp, Wompi, mapas) se abren en el navegador, no dentro de la app.
function abrirFuera(url) {
  if (url.startsWith("https://") || url.startsWith("http://") || url.startsWith("mailto:")) {
    void shell.openExternal(url);
  }
}

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 380,
    backgroundColor: "#0F0F0F",
    autoHideMenuBar: true,
    title: "Citas Rápidas",
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });

  ventana.webContents.setWindowOpenHandler(({ url }) => {
    if (new URL(url).origin === ORIGEN) return { action: "allow" };
    abrirFuera(url);
    return { action: "deny" };
  });
  ventana.webContents.on("will-navigate", (evento, url) => {
    if (new URL(url).origin === ORIGEN) return;
    evento.preventDefault();
    abrirFuera(url);
  });

  void ventana.loadURL(APP_URL);
  return ventana;
}

// Una sola ventana: abrir el acceso directo otra vez enfoca la que ya está abierta.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let ventana = null;
  app.on("second-instance", () => {
    if (!ventana) return;
    if (ventana.isMinimized()) ventana.restore();
    ventana.focus();
  });
  app.whenReady().then(() => {
    ventana = crearVentana();
  });
  app.on("window-all-closed", () => app.quit());
}
