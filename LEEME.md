# TRAMO Ejes

Autodiagnóstico orientativo para pymes y autónomos con los 5 ejes de TRAMO: **Producto, Proveedor, Gestión, Escaparate y Cliente**.
Funciona sin conexión, sin cuentas, y guarda los datos solo en el dispositivo. Versión 1.0.1 (7 de diciembre de 2026).

## Estructura

```
TRAMO Ejes\
├─ LEEME.md                  este archivo
├─ comun\
│  ├─ web\                   NÚCLEO ÚNICO (HTML/CSS/JS). También es una PWA (manifest + service worker).
│  │  ├─ index.html
│  │  ├─ css\app.css         identidad de consultoriatramo.com (papel, navy, azul; Fraunces + Public Sans)
│  │  ├─ js\datos.js         preguntas, consejos, niveles y enlaces  ← aquí se cambia el contenido
│  │  ├─ js\radar.js         gráfico radar en SVG puro
│  │  ├─ js\app.js           lógica, puntuación, historial (localStorage), impresión/PDF
│  │  ├─ fonts\  img\        fuentes autoalojadas de la web e iconos
│  │  ├─ manifest.webmanifest, sw.js
│  ├─ iconos\                icono maestro (SVG y PNG 1024)
│  └─ pruebas\cdp-prueba.js  prueba automática (Chrome/Electron por DevTools)
├─ windows\                  proyecto Electron (package.json, main.js, preload.js, recursos\icono.ico)
├─ android\                  proyecto Android nativo (Kotlin + WebView, sin AndroidX ni librerías)
├─ distribucion\
│  ├─ LEEME.md               cómo instalar
│  ├─ windows\               instalador y portable .exe + construccion\construir.ps1
│  └─ android\               APK y AAB firmados + construccion\construir.ps1 + construccion\clave\
└─ eliminar\                 restos que se pueden borrar a mano
```

El código web solo existe en `comun\web`. En Android lo copia la propia compilación de Gradle (tarea `copiarNucleoWeb`) a `assets\web`; en Windows lo copia el script de construcción a `windows\web`. No hay que duplicarlo a mano.

## Cómo reconstruir

Las compilaciones se hacen fuera de OneDrive, en `C:\workspace\tramo-ejes-build\`, para que `node_modules` y las cachés de Gradle no se sincronicen. Los artefactos se copian de vuelta a `distribucion\`.

- **Windows**: `distribucion\windows\construccion\construir.ps1` (usa Node.js portable en `C:\workspace\node`).
- **Android**: `distribucion\android\construccion\construir.ps1` (JDK 17, SDK en `C:\workspace\android-sdk`). `-SoloDebug` para una APK de pruebas.
- **Web/PWA**: sirve la carpeta `comun\web` con cualquier servidor (por ejemplo `npx serve comun\web`). El service worker solo se activa por http(s).

Para ejecutarlos: clic derecho en el `.ps1` → «Ejecutar con PowerShell», o desde una terminal `powershell -ExecutionPolicy Bypass -File construir.ps1`.

## Cambiar el contenido

Preguntas, consejos y niveles están en `comun\web\js\datos.js`. Al subir de versión, cambia el número en `windows\package.json`, en `android\app\build.gradle.kts` (`versionCode` +1 y `versionName`), en la pantalla «Acerca de» (`js\app.js`) y en `sw.js` (`VERSION`).

## Base del contenido

- `TRAMO\00_Concepto_y_Bases\TRAMO_Perfil_Funcional_Cinco_Ejes.docx` (preguntas de diagnóstico, sub-indicadores de Gestión, «un eje por debajo de 2 de 5 es alerta», no promediar los cinco ejes, repetir la medición, factores que se nombran aparte).
- `consultoriatramo.com/metodologia` (descripción pública de cada eje).
- `TRAMO\01_Documentos_Internos\Cerebro_de_Marca` (kit de marca y reglas de voz: de tú, frases cortas, sin guiones largos, «Los 5 ejes» en público).

## Identificadores

- Windows: appId `com.consultoriatramo.ejes`, instalador por usuario, sin firma de código (Windows SmartScreen puede avisar la primera vez).
- Android: paquete `com.consultoriatramo.ejes`, Android 8.0+, sin permiso de Internet. **El paquete no se puede cambiar una vez publicado.**

## Repositorio público

Código en https://github.com/aleppk/tramo-ejes (Apache-2.0). Presentación pública en `README.md`; plan para F-Droid en `FDROID.md`. `PROGRESO.md`, `eliminar\`, los binarios y la clave no se suben.
