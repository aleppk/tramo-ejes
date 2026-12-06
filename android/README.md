# android/ · Proyecto Android (Gradle)

Envoltorio nativo mínimo del núcleo web: Kotlin + `WebView`, sin AndroidX ni librerías.

| Ruta | Contenido |
|---|---|
| `build.gradle.kts` | Plugins: Android Gradle Plugin 8.13.2 y Kotlin 2.1.21. |
| `settings.gradle.kts`, `gradle.properties` | Nombre del proyecto, repositorios y opciones. |
| `gradle/wrapper/`, `gradlew`, `gradlew.bat` | Wrapper oficial de Gradle 8.13. |
| `app/build.gradle.kts` | Identificador, versión, SDK (min 26, target 36), R8, firma opcional y la tarea **`copiarNucleoWeb`**, que copia `../comun/web` a `assets/web` en cada compilación (sin `sw.js`, `manifest.webmanifest` ni `.md`). |
| `app/proguard-rules.pro` | Reglas de R8; conserva el puente JavaScript → Android. |
| `app/src/main/java/com/consultoriatramo/ejes/MainActivity.kt` | Carga `file:///android_asset/web/index.html`, bloquea la red de la vista web, abre los enlaces `https` fuera de la app, imprime/guarda en PDF y gestiona el botón Atrás. |
| `app/src/main/res/` | Iconos vectoriales, colores, textos, tema y exclusión de copias en la nube. |

```bash
./gradlew assembleDebug
./gradlew assembleRelease    # sin firmar si no se pasa -PfirmaProps
./gradlew bundleRelease
```

No copies a mano el núcleo web dentro de este proyecto: lo hace Gradle.
