# TRAMO Ejes

Autodiagnóstico orientativo para **pymes y autónomos** basado en los 5 ejes de TRAMO: **Producto, Proveedor, Gestión, Escaparate y Cliente**.

Respondes 30 preguntas sencillas y obtienes tu perfil en un gráfico de radar, tu eje más fuerte, el más flojo y consejos concretos para cada punto débil. Puedes repetirlo y comparar tu evolución.

- Para **Android**, **Windows** y como **web instalable (PWA)**, con un único núcleo web compartido.
- Sin cuentas, sin anuncios, sin analítica. Las respuestas se guardan solo en el dispositivo.
- Android: sin permiso de Internet; la vista web tiene bloqueada la red. Los enlaces (web de TRAMO, WhatsApp) se abren fuera, en el navegador o la app del sistema, solo si el usuario los pulsa.
- Identificador: `com.consultoriatramo.ejes` · Versión actual: **1.0.1** (versionCode 2) · Android 8.0 o superior.

## Licencia

Código bajo **Apache License 2.0** (ver [`LICENSE`](LICENSE) y [`NOTICE`](NOTICE)). © 2026 Amador Luengo.
Fuentes Fraunces y Public Sans bajo **SIL Open Font License 1.1** ([`comun/web/fonts/OFL.txt`](comun/web/fonts/OFL.txt)).
El nombre y el logotipo de TRAMO son marca de Consultoría TRAMO y no se licencian: una versión derivada debe usar otro nombre e icono.

## Estructura del repositorio

| Carpeta | Qué contiene |
|---|---|
| [`comun/`](comun/README.md) | **Núcleo único** en HTML/CSS/JS (`comun/web`), iconos maestros y prueba automática. |
| [`android/`](android/README.md) | Proyecto Android nativo (Kotlin + WebView, sin librerías). Gradle copia `comun/web` a los assets al compilar. |
| [`windows/`](windows/README.md) | Proyecto Electron para el instalador y la versión portable de Windows. |
| [`fastlane/`](fastlane/README.md) | Ficha de la tienda en formato Fastlane para F-Droid. |
| [`distribucion/`](distribucion/LEEME.md) | Instrucciones de instalación y scripts de compilación firmada. Los `.apk`, `.aab`, `.exe` y la clave **no** se suben. |
| [`LEEME.md`](LEEME.md) | Guía interna de mantenimiento (contenido, versiones, base metodológica). |
| [`FDROID.md`](FDROID.md) | Plan y receta para el catálogo oficial de F-Droid. |

## Compilar

### Android (Linux / macOS)

Requisitos: JDK 17 y Android SDK (plataforma 36). El wrapper descarga Gradle 8.13 (AGP 8.13.2, Kotlin 2.1.21).

```bash
git clone https://github.com/aleppk/tramo-ejes.git
cd tramo-ejes/android
export ANDROID_HOME="$HOME/Android/Sdk"
./gradlew assembleRelease
# Resultado: app/build/outputs/apk/release/app-release-unsigned.apk
```

La tarea `copiarNucleoWeb` copia `../comun/web` a los assets de la app (sin `sw.js` ni `manifest.webmanifest`, que solo usa la PWA). No hace falta PowerShell ni ningún paso previo.

### Android (Windows)

```powershell
cd tramo-ejes\android
$env:ANDROID_HOME = "C:\ruta\al\android-sdk"
.\gradlew.bat assembleRelease
```

### Windows (Electron)

Requisitos: Node.js 20 o superior.

```powershell
cd tramo-ejes\windows
robocopy ..\comun\web web /MIR    # Electron carga el núcleo desde windows\web
npm install
npx electron-builder --win nsis portable --x64 --publish never
```

En el PC de desarrollo lo hace todo `distribucion/windows/construccion/construir.ps1`.

### Web (PWA)

Sirve la carpeta `comun/web` con cualquier servidor HTTPS (o `npx serve comun/web` en local).

## Firma (sin secretos en el repositorio)

Sin configuración de firma, la APK sale sin firmar. Para firmar, crea **fuera del repositorio** un `keystore.properties` (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`) y pásalo con `-PfirmaProps=/ruta/keystore.properties` o la variable `TRAMO_FIRMA_PROPS`. En el PC lo hace `distribucion/android/construccion/construir.ps1`.

Huella SHA-256 del certificado de firma Android (dato público):
`f761cffba66855c78419baea912d328b9b677b7471379dbd4331194839f6aa9f`

## Estado en F-Droid

Preparada para el catálogo oficial, con dos puntos abiertos: faltan **capturas de un móvil real** y el **botón de WhatsApp** probablemente añadiría un aviso *Anti-Feature*. Además, hay que cumplir 3 meses de historial público. Ver [`FDROID.md`](FDROID.md).

## Aviso

El resultado es **orientativo** y no sustituye un análisis profesional del negocio.
