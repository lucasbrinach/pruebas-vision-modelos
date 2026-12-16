# Bitácora de sesión (configuración / código)

## 2026-12-16 — Configuración de arquitectura de pruebas de visión

- **Fecha:** 2026-12-16 13:43:21 CST (UTC-06:00), America/Mexico_City
- **Objetivo:** Dejar lista la arquitectura para probar modelos de visión con la
  carpeta `Revisar`, sin ejecutar en esta sesión el análisis de las imágenes.
- **Proceso:**
  1. Se inspeccionó el directorio y se confirmó la existencia de la carpeta
     `Revisar` con cuatro imágenes.
  2. Se creó `AGENTS.md` con el protocolo, prohibiciones, formato de registro y
     memoria de tareas recurrentes.
  3. Se creó `PROMPT_INICIAR.md` con el prompt portátil optimizado.
  4. Se creó `bitacora.md` como registro append-only.
  5. Se creó `scripts/append_bitacora.sh` para forzar escritura solo al final.
  6. Se documentó esta sesión de configuración en este archivo.
- **Errores y correcciones:** Sin errores.
- **Decisiones de diseño:**
  - El activador es la palabra `iniciar`, resuelta mediante `AGENTS.md`.
  - Se prohíbe leer `bitacora.md` y se provee un helper append-only.
  - El prompt no revela nombres ni formatos de las imágenes para que el modelo los
    descubra por sí mismo.
  - La bitácora oficial de experimentos es `bitacora.md`; este archivo queda solo
    para tareas de configuración/código.
- **Iteraciones:** 1.

## 2026-12-16 — Inicialización de Git y conexión con GitHub

- **Fecha:** 2026-12-16 13:49:14 CST (UTC-06:00), America/Mexico_City
- **Objetivo:** Inicializar el repositorio Git local, conectarlo con
  `git@github.com:lucasbrinach/pruebas-vision-modelos.git` y publicar la
  arquitectura inicial.
- **Proceso:** Se creó `.gitignore` para excluir `.DS_Store`, se inicializó el
  repositorio en la rama `main`, se agregó el remoto `origin` y se preparó el
  primer commit con los documentos de arquitectura.
- **Errores y correcciones:** Sin errores. La conexión SSH se validó con
  `git ls-remote origin`, que respondió correctamente con el remoto aún vacío.
- **Decisiones de diseño:** Excluir archivos `.DS_Store` y conservar las imágenes
  de `Revisar` dentro del repositorio para que las pruebas sean reproducibles.
- **Iteraciones:** 1.

## 2026-12-16 — Sitio web interactivo y publicación en GitHub Pages

- **Fecha:** 2026-12-16 14:22:43 CST (UTC-06:00), America/Mexico_City
- **Objetivo:** Crear una vista HTML/CSS/JS que muestre de forma gráfica e
  interactiva los experimentos de `bitacora.md`, aplicar la paleta de coolors.co,
  documentar cómo publicar el sitio y dejar lista la actualización para futuras
  pruebas.
- **Proceso:**
  1. Se leyó `bitacora.md` con los 6 experimentos registrados y se creó
     `scripts/generar_datos.py` para transformarlos en `data/experimentos.json`
     (incluyendo la normalización de la entrada mal formada de DeepSeek a partir de
     su nota de corrección append-only).
  2. Se creó `index.html` en la raíz, con estilos en `assets/css/styles.css`,
     tokens de color en `assets/css/theme.css` y lógica en `assets/js/app.js`.
  3. Se implementaron tarjetas de resumen, dona de distribución, barras por modelo,
     matriz modelo × imagen, cronología, filtros por resultado, búsqueda, tarjetas
     expandibles con análisis por imagen y lightbox comparativo por imagen.
  4. Se verificó con Chrome headless: render de 6 modelos, 4 imágenes, filtros,
     búsqueda, apertura de detalles, modal, cierre con Escape y ausencia de errores
     de ejecución.
  5. Se analizó la paleta encontrada en `docs/palette-2.scss` (coolors.co «me gusta
     vintage»: eggshell, burnt peach, twilight indigo, muted teal, apricot cream),
     se reubicó en `assets/css/palette-vintage.scss` y se aplicó a los tokens y
     componentes del sitio.
  6. Se documentó el proceso de publicación en
     `docs/publicar-en-github-pages.md` y se actualizó `AGENTS.md` con la memoria
     del mantenimiento del sitio.
- **Errores y correcciones:** Al inicio no se encontraba el archivo de colores en
  `docs`; se construyó el tema con una paleta provisional. Durante la sesión apareció
  `docs/palette-2.scss`; se reubicó en `assets/css/palette-vintage.scss` y se
  reemplazaron los tokens y colores hardcodeados por la paleta solicitada. Las
  pruebas interactivas pasaron sin errores.
- **Decisiones de diseño:**
  - Publicar desde la raíz de `main` con GitHub Pages y `.nojekyll`; el sitio usa
    rutas relativas para funcionar en el subdirectorio del proyecto.
  - Generar un JSON estático desde la bitácora para mantener el sitio reproducible
    y fácil de actualizar tras nuevos experimentos.
  - No usar frameworks ni dependencias externas; gráficos en SVG/CSS/JS puro.
  - Centralizar la paleta en `assets/css/theme.css`, con el archivo original de
    coolors.co conservado como referencia en `assets/css/palette-vintage.scss`.
  - Mantener visible el contexto: Zed + OpenCode y modelos desde Command Code vía
    API a OpenCode.
- **Iteraciones:** 2 (tema inicial y ajuste completo a la paleta vintage de
  coolors.co).

## 2026-12-16 — README y publicación completa

- **Fecha:** 2026-12-16 15:15:54 CST (UTC-06:00), America/Mexico_City
- **Objetivo:** Agregar un `README.md` claro para visitantes del repositorio, con el
  enlace a GitHub Pages y la información esencial del experimento, y publicarlo.
- **Proceso:** Se verificó que el sitio publicado responde con HTTP 200 en
  `https://lucasbrinach.github.io/pruebas-vision-modelos/`; se redactó `README.md`
  con enlace al sitio, tabla de resultados, protocolo, estructura de carpetas, pasos
  para actualizar y vista previa local; se añadió su referencia en `AGENTS.md`.
- **Errores y correcciones:** Sin errores.
- **Decisiones de diseño:** El README funciona como portada para humanos y distingue
  claramente `bitacora.md` (resultados) de `docs/bitacora-sesion.md` (configuración).
- **Iteraciones:** 1.
