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
