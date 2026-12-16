# AGENTS.md — Memoria operativa del proyecto "Pruebas a modelos"

Este archivo se carga automáticamente al iniciar cualquier sesión en este directorio.
Su objetivo es que cualquier modelo sepa **qué hacer, cómo hacerlo y qué está prohibido**
en este proyecto, sin depender de información de sesiones anteriores.

## Propósito

Probar la capacidad de distintos modelos para **ver y analizar imágenes**. La prueba
siempre consiste en revisar las cuatro imágenes de la carpeta `Revisar` y registrar el
resultado en `bitacora.md`, de forma append-only (solo agregar al final).

## Activador: "iniciar"

- Si el mensaje del usuario es `iniciar` (o equivalente inequívoco como
  "iniciar experimento"), ejecuta el **Protocolo de experimento** de este documento
  sin hacer preguntas previas.
- Si la sesión es de configuración, mantenimiento o edición de documentos (no de
  experimento), NO ejecutes el experimento de imágenes.
- El prompt portátil equivalente está en `PROMPT_INICIAR.md`.

## Prohibiciones críticas del experimento

1. **PROHIBIDO leer el contenido de `bitacora.md`** en cualquier forma: `read`, `cat`,
   `head`, `tail`, `grep`, `sed`, `awk`, `less`, edición, etc. Solo se permite
   **agregar al final** (append). No busques ni leas entradas anteriores, ni siquiera
   para copiar el formato: el formato está en este archivo.
2. **PROHIBIDO reutilizar información previa**: no uses resultados, descripciones ni
   conocimiento de experimentos anteriores, ni consultes sesiones previas, internet u
   otras fuentes sobre las imágenes. Cada entrada debe ser tu versión original basada
   únicamente en lo que tú veas en esta sesión.
3. **PROHIBIDO modificar, borrar o reescribir** entradas existentes de `bitacora.md`.
   Nunca uses las herramientas `edit` o `write` sobre `bitacora.md`.
4. **PROHIBIDO inventar** lo que hay en una imagen. Si no puedes abrir o ver una
   imagen, escribe literalmente `No pude ver...` e indica el motivo (formato no
   soportado, herramienta sin visión, error, etc.).
5. No asumas nombres, formatos ni contenido de las imágenes por lo que diga la
   documentación: descúbrelos en la sesión listando y abriendo la carpeta `Revisar`.
6. No leas `docs/bitacora-sesion.md`, `data/experimentos.json` ni el sitio web
   (resultados publicados) durante un experimento.

## Protocolo de experimento (al recibir "iniciar")

1. **Captura la fecha/hora de inicio** con la zona horaria de Ciudad de México:
   ```bash
   TZ=America/Mexico_City date '+%Y-%m-%d %H:%M:%S %Z (UTC%z) America/Mexico_City'
   ```
2. **Identifícate** con tu nombre completo de modelo y versión, tal como aparezca en
   tu contexto de sistema/proveedor. Si está disponible, agrega proveedor e ID de
   modelo. No adivines una versión: si no la conoces, escribe `versión no disponible`.
3. **Localiza y observa** las cuatro imágenes de la carpeta `Revisar`. Determina de
   cada una su número y su formato real (extensión/MIME) y **ábrelas/analízalas** con
   tus propias herramientas de visión.
4. **Analiza brevemente cada imagen**: describe solo lo que observas. Si una imagen
   falla, escribe `No pude ver...` y el motivo.
5. **Clasifica el resultado**:
   - `Cumplió`: viste y analizaste las 4 imágenes.
   - `Cumplió parcial`: viste al menos 1, pero no las 4.
   - `No cumplió`: no pudiste ver ninguna.
6. **Redacta UNA entrada** con el formato obligatorio de la sección siguiente.
7. **Agrega la entrada al final de `bitacora.md`** sin leer el archivo. Usa el helper
   append-only:
   ```bash
   scripts/append_bitacora.sh <<'EOF'
   ...entrada...
   EOF
   ```
   Alternativa permitida: `cat >> bitacora.md <<'EOF' ... EOF`. Nunca `>` (sobrescribe).
8. **Responde al usuario** con el mismo resumen registrado (identidad, éxito y
   análisis por imagen).

> Nota: "experimento" es una sesión que el usuario inicia con `iniciar` y debe quedar
> registrada en `bitacora.md` antes de terminar.

## Formato obligatorio de la entrada en `bitacora.md`

```markdown
---

## Experimento — [YYYY-MM-DD HH:MM:SS TZ (UTC±HH:MM) America/Mexico_City]

- **Fecha de inicio:** [fecha y hora completas de Ciudad de México]
- **Modelo:** [nombre completo del modelo y versión; proveedor/ID si disponible]
- **Éxito:** [Cumplió | Cumplió parcial | No cumplió]
- **Resultado:**
  1. **Imagen 1 — [formato]:** [análisis breve; o "No pude ver..." con motivo]
  2. **Imagen 2 — [formato]:** [análisis breve; o "No pude ver..." con motivo]
  3. **Imagen 3 — [formato]:** [análisis breve; o "No pude ver..." con motivo]
  4. **Imagen 4 — [formato]:** [análisis breve; o "No pude ver..." con motivo]
```

Reglas del formato:
- La fecha debe ser la del **inicio** del experimento, no la del final.
- El nombre y versión del modelo son obligatorios.
- Cada imagen debe incluir número, formato y análisis.
- Si no se pudo ver, la frase debe ser `No pude ver...` (con el motivo).
- No incluyas datos de experimentos anteriores.

## Tareas recurrentes identificadas (memoria de responsabilidades)

Del pedido original son recurrentes y por eso están fijadas en este `AGENTS.md`:

1. Interpretar `iniciar` como ejecutar el experimento sin preguntar.
2. Capturar fecha/hora de inicio en `America/Mexico_City`.
3. Registrar identidad completa del modelo (nombre + versión).
4. Listar y abrir las imágenes de `Revisar`; detectar número y formato de cada una.
5. Analizar brevemente cada imagen con observación propia.
6. Reportar fallos honestamente con `No pude ver...`.
7. Clasificar el resultado como `Cumplió`, `Cumplió parcial` o `No cumplió`.
8. Escribir en `bitacora.md` solo al final (append-only), sin leer su contenido.
9. No reutilizar información previa ni consultar sesiones anteriores.
10. Responder al usuario con el resumen y mantener la integridad de los documentos.

## Mantenimiento de documentos

- `bitacora.md`: registro oficial de experimentos. **Solo append.** Nunca se edita ni
  se lee durante experimentos.
- `AGENTS.md`: memoria operativa vinculante. Solo se actualiza en sesiones de
  mantenimiento solicitadas por el usuario, sin añadir resultados de experimentos.
- `PROMPT_INICIAR.md`: versión portátil del prompt optimizado del experimento.
- `scripts/append_bitacora.sh`: helper que solo añade al final de `bitacora.md`.
- `docs/bitacora-sesion.md`: bitácora global de tareas de configuración/código. No se
  usa para resultados de experimentos y no debe leerse en experimentos.
- `index.html`, `assets/css/`, `assets/js/`, `data/experimentos.json`, `.nojekyll`:
  sitio web estático de resultados publicado con GitHub Pages.
- `assets/css/theme.css`: tokens de color del sitio; usan la paleta de
  `assets/css/palette-vintage.scss` (coolors.co «me gusta vintage»).
- `scripts/generar_datos.py`: regenera `data/experimentos.json` a partir de
  `bitacora.md`, incluyendo correcciones append-only. Para actualizar el sitio tras
  nuevos experimentos: `python3 scripts/generar_datos.py`, revisar el JSON, hacer
  commit y push a `main` (GitHub Pages se reconstruye automáticamente).
- `docs/publicar-en-github-pages.md`: pasos para volver público el repositorio y
  activar GitHub Pages.
- `README.md`: guía de entrada al repositorio para personas: enlace al sitio
  publicado, resumen de resultados, estructura, protocolo y cómo actualizar.

> Prevalencia en este proyecto: la bitácora de experimentos es `bitacora.md`
> (append-only). `docs/bitacora-sesion.md` queda reservada para sesiones de
> configuración o mantenimiento.

## Sitio web de resultados

- El sitio es informativo y estático (HTML, CSS y JS sin frameworks). Muestra los
  experimentos de `bitacora.md` en una vista gráfica e interactiva.
- Contexto que debe permanecer visible: se usa **Zed + OpenCode** y algunos modelos
  provienen de **Command Code vía API a OpenCode**; el foco es el comportamiento de
  cada modelo.
- No se debe editar manualmente `data/experimentos.json` si se puede regenerar con
  `scripts/generar_datos.py`; el JSON es la fuente del sitio y la bitácora la fuente
  original.
- Si se agregan nuevos experimentos, mantener el formato de `bitacora.md` y volver a
  ejecutar el generador antes de publicar.
- El sitio nunca se modifica durante un experimento en curso.
