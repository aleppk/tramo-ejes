# comun/ · Núcleo compartido

Todo el contenido y la lógica de TRAMO Ejes viven aquí, **una sola vez**. Android y Windows lo empaquetan al compilar.

| Ruta | Contenido |
|---|---|
| `web/index.html` | Página única de la app (con política de seguridad de contenido estricta: nada se carga de fuera). |
| `web/css/app.css` | Estilos con la identidad de consultoriatramo.com (papel, azul marino, azul; Fraunces + Public Sans). |
| `web/js/datos.js` | **Contenido**: preguntas, consejos, niveles y enlaces. Aquí se cambia el cuestionario. |
| `web/js/radar.js` | Gráfico de radar en SVG puro. |
| `web/js/app.js` | Lógica, puntuación, historial (localStorage), comparación, impresión/PDF y pantalla «Acerca de». |
| `web/fonts/` | Fuentes autoalojadas (woff2) y su licencia `OFL.txt`. |
| `web/img/`, `web/favicon.ico` | Iconos de la app. |
| `web/manifest.webmanifest`, `web/sw.js` | Solo para la versión web instalable (PWA): no se copian a Android. |
| `iconos/` | Icono maestro en SVG y PNG 1024. |
| `pruebas/cdp-prueba.js` | Prueba automática que recorre un diagnóstico completo en Chrome/Electron mediante DevTools. |

Al subir de versión, cambia también `VERSION` en `web/sw.js` y el número que aparece en «Acerca de» (`web/js/app.js`).
