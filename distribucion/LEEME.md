# TRAMO Ejes 1.0.0: cómo instalar

## Windows
- **Instalador**: `windows\TRAMO-Ejes-Instalador-1.0.0.exe`. Se instala solo para tu usuario (no pide permisos de administrador) y crea accesos en el escritorio y en el menú Inicio. Se desinstala desde Configuración → Aplicaciones.
- **Portable**: `windows\TRAMO-Ejes-Portable-1.0.0.exe`. Se ejecuta sin instalar (tarda unos segundos en abrir porque se descomprime).
- No está firmado con certificado de código: si Windows SmartScreen avisa, pulsa «Más información» → «Ejecutar de todas formas».
- El historial se guarda en `%APPDATA%\TRAMO Ejes` (instalador y portable comparten historial).

## Android
- **APK**: `android\TRAMO-Ejes-1.0.0.apk`. Pásala al móvil y ábrela (hay que permitir «instalar apps de origen desconocido» para el gestor de archivos). Android 8.0 o superior.
- **AAB**: `android\TRAMO-Ejes-1.0.0.aab`. Es el formato que pide Google Play; no se instala directamente.
- La clave de firma está en `android\construccion\clave\`. **Haz una copia de esa carpeta fuera del PC.** Sin ella no podrás actualizar la app.

## Web (PWA)
La carpeta `..\comun\web` se puede subir tal cual a un hosting con HTTPS (por ejemplo una subcarpeta de consultoriatramo.com). Desde el navegador del móvil se puede «Añadir a pantalla de inicio» y funciona sin conexión.

## Repositorio público y F-Droid
De esta carpeta solo se suben `LEEME.md` y los scripts `construccion\construir.ps1` (con su `LEEME.md`). Instaladores, APK, AAB, capturas y `android\construccion\clave\` se quedan solo en el PC. El plan para F-Droid está en `FDROID.md`, en la raíz.
