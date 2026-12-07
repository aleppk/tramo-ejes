# TRAMO Ejes en F-Droid

Estado: **preparada, con dos decisiones pendientes y pendiente de plazo**. No se ha enviado nada a F-Droid.

## Cumplimiento de la política de inclusión

| Requisito | Estado |
|---|---|
| Código libre con licencia OSI | ✅ Apache-2.0 (también `windows/package.json`) |
| Recursos con licencia libre | ✅ Fuentes Fraunces y Public Sans con OFL 1.1 (`comun/web/fonts/OFL.txt`); iconos propios |
| Sin SDK privativos | ✅ Cero dependencias en Android (Electron solo se usa en la versión de Windows, fuera de la receta) |
| Compilación por línea de comandos sin PowerShell | ✅ `./gradlew assembleRelease` desde `android/`; la tarea Gradle `copiarNucleoWeb` copia `comun/web` a los assets |
| Versión identificable | ✅ Etiquetas `v1.0.0` (versionCode 1) y `v1.0.1` (versionCode 2) |
| Identificador propio | ✅ `com.consultoriatramo.ejes` |
| «Envoltorio de una web» | ⚠️ Probablemente aceptable: la web va **empaquetada** dentro de la APK (no carga nada de Internet), funciona sin conexión y añade funciones nativas (impresión/PDF, botón Atrás, enlaces externos). La decisión es del revisor. |
| Ficha Fastlane | ✅ es-ES y en-US · ⚠️ capturas provisionales (ver abajo) |
| Anti-Features previsibles | ⚠️ **NonFreeNet** por el botón de WhatsApp (ver abajo) |
| 3 meses de historial público | ⏳ Cuenta desde el primer commit público |

### Decisión pendiente 1: botón de WhatsApp

La app ofrece contactar por WhatsApp (abre un enlace `https://wa.me/...` fuera de la app). F-Droid suele marcar esto con la Anti-Feature **NonFreeNet** («promociona o depende de un servicio de red no libre»). La app seguiría siendo admitida, pero con la etiqueta visible.
Opciones: (a) mantenerlo y aceptar la etiqueta; (b) en una versión para F-Droid, dejar solo la web y el correo. Por ahora **se mantiene** (decisión de negocio pendiente).

### Decisión pendiente 2: capturas de teléfono

Las capturas de `fastlane/.../phoneScreenshots/` están generadas con el **mismo núcleo web en un navegador con tamaño de móvil**, no en un teléfono físico (el emulador de este PC no dibuja la pantalla). Son fieles a la interfaz, pero conviene sustituirlas por capturas de un móvil real antes de enviar.

## Borrador de metadatos para `fdroiddata`

Archivo: `metadata/com.consultoriatramo.ejes.yml`

```yaml
Categories:
  - Money
License: Apache-2.0
AuthorName: Amador Luengo
WebSite: https://consultoriatramo.com
SourceCode: https://github.com/aleppk/tramo-ejes
IssueTracker: https://github.com/aleppk/tramo-ejes/issues
Changelog: https://github.com/aleppk/tramo-ejes/tree/main/fastlane/metadata/android/es-ES/changelogs

AutoName: TRAMO Ejes
AntiFeatures:
  NonFreeNet:
    es: La app ofrece un enlace para contactar por WhatsApp.
    en: The app offers a link to contact the consultancy via WhatsApp.

RepoType: git
Repo: https://github.com/aleppk/tramo-ejes.git

Builds:
  - versionName: 1.0.0
    versionCode: 1
    commit: v1.0.0
    subdir: android/app
    gradle:
      - yes
  - versionName: 1.0.1
    versionCode: 2
    commit: v1.0.1
    subdir: android/app
    gradle:
      - yes
    # Si el escáner protestara por el proyecto Electron (no se usa en Android):
    # scandelete:
    #   - windows

AllowedAPKSigningKeys: f761cffba66855c78419baea912d328b9b677b7471379dbd4331194839f6aa9f

AutoUpdateMode: Version
UpdateCheckMode: Tags
CurrentVersion: 1.0.1
CurrentVersionCode: 2
```

Categoría: «Money» es la más cercana en la lista de F-Droid para una herramienta de negocio; el revisor puede proponer otra.

Comprobación local (Linux, con `fdroidserver` y un clon de `fdroiddata`):

```bash
fdroid readmeta
fdroid rewritemeta com.consultoriatramo.ejes
fdroid lint com.consultoriatramo.ejes
fdroid build -v -l com.consultoriatramo.ejes
```

## Compilaciones reproducibles y firma

- Ya aplicado: sin dependencias, `vcsInfo.include = false`, `dependenciesInfo` desactivado, versiones fijas.
- Para intentar la firma del autor: subir la APK firmada a la *release* `v1.0.0` de GitHub y añadir `Binaries: https://github.com/aleppk/tramo-ejes/releases/download/v%v/TRAMO-Ejes-%v.apk`.
- Si no es reproducible, F-Droid firma con su propia clave (no se podrá actualizar entre versiones de Play y de F-Droid sin desinstalar, y el historial local se perdería).
- Con «Firma de apps de Google Play», las APK de Play nunca serán intercambiables con las de F-Droid.

## Lista de comprobación antes de enviar

- [ ] Decidir el botón de WhatsApp (mantener con NonFreeNet o quitarlo en la versión F-Droid).
- [ ] Sustituir las capturas por capturas de un móvil real (1080×1920 o similar) en `fastlane/metadata/android/es-ES/images/phoneScreenshots/`.
- [ ] Repositorio público con historial desde el primer commit.
- [ ] Fecha más temprana: **3 meses después del primer commit público** (si se sube el 6/12/2026, a partir del **6/03/2027**).
- [ ] Etiqueta y `changelogs/<versionCode>.txt` por versión.
- [ ] Probar la receta con `fdroid build`.
- [ ] Merge request en `fdroiddata`.
