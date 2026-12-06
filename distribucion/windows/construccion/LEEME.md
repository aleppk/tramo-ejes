# distribucion/windows/construccion/ · Compilación de Windows

- `construir.ps1`: copia `windows/` a `C:\workspace\tramo-ejes-build\windows`, mete dentro el núcleo `comun/web`, instala dependencias con npm y genera con electron-builder el instalador y la versión portable (sin firma de código). Deja los `.exe` en `distribucion/windows/`.
- `-SinInstalarDependencias` reutiliza `node_modules` si ya existe.

Requisitos: Node.js (portable en `C:\workspace\node` o el del sistema).
