# distribucion/android/construccion/ · Compilación firmada Android

- `construir.ps1`: copia `android/` y `comun/web/` a `C:\workspace\tramo-ejes-build\android-src` (fuera de OneDrive y con la misma estructura que el repositorio), compila en release con R8, **firma** y deja la APK y el AAB en `distribucion/android/`. `-SoloDebug` genera una APK de pruebas.
- `clave/` (**solo en el PC, nunca en GitHub**): almacén `.jks`, `keystore.properties` con las contraseñas y `LEEME_CLAVE.txt`. Haz copia fuera del PC.

Requisitos: JDK 17 y Android SDK en `C:\workspace\android-sdk`.
