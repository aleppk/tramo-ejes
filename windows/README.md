# windows/ · Versión de Windows (Electron)

| Archivo | Contenido |
|---|---|
| `package.json` | Nombre, versión, licencia (Apache-2.0) y configuración de `electron-builder` (instalador NSIS por usuario + portable). |
| `main.js` | Ventana principal; carga `web/index.html` y abre los enlaces externos en el navegador. |
| `preload.js` | Puente mínimo y seguro entre la página y Electron. |
| `recursos/icono.ico` | Icono de la aplicación. |
| `.gitignore` | Excluye `node_modules/`, `salida/` y `web/` (copia temporal del núcleo). |

Para compilar hay que copiar antes `../comun/web` a `web/` (lo hace `distribucion/windows/construccion/construir.ps1`, o a mano con `robocopy ..\comun\web web /MIR`), y después `npm install` y `npx electron-builder --win nsis portable --x64 --publish never`.

Esta parte no interviene en la versión Android ni en F-Droid.
