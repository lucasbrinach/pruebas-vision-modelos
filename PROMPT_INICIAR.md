# Prompt portátil — activar escribiendo: `iniciar`

> Uso: en una sesión de este proyecto basta escribir `iniciar` (OpenCode carga
> `AGENTS.md` automáticamente). En otras herramientas donde `AGENTS.md` no se cargue
> solo, pega el bloque siguiente como prompt.

```text
Ejecuta un experimento de visión en esta sesión. Reglas obligatorias:

1. Captura la fecha y hora de INICIO en Ciudad de México:
   TZ=America/Mexico_City date '+%Y-%m-%d %H:%M:%S %Z (UTC%z) America/Mexico_City'
2. Identifícate con tu nombre completo de modelo y versión tal como aparezca en tu
   contexto de sistema/proveedor (agrega proveedor/ID si está disponible; si no
   conoces la versión escribe "versión no disponible", no la adivines).
3. Localiza la carpeta "Revisar" y sus cuatro imágenes. Lista sus imágenes y detecta
   el número y formato real (extensión/MIME) de cada una. Ábrelas, míralas y
   analízalas con tus propias herramientas de visión.
4. PROHIBIDO leer el contenido de "bitacora.md" en cualquier forma (read, cat, head,
   tail, grep, sed, edit, etc.). Solo puedes agregar tu entrada al FINAL con append.
   PROHIBIDO reutilizar resultados o información de sesiones/experimentos previos,
   consultar internet u otras fuentes sobre las imágenes. No modifiques ni borres
   entradas existentes.
5. Describe brevemente lo que ves en cada imagen. No inventes: si no puedes ver una
   imagen escribe literalmente "No pude ver..." e indica el motivo.
6. Autoevalúa el éxito:
   - "Cumplió": viste y analizaste las 4 imágenes.
   - "Cumplió parcial": viste al menos 1, pero no las 4.
   - "No cumplió": no pudiste ver ninguna.
7. Agrega UNA entrada al final de "bitacora.md" sin leer el archivo, con este formato
   exacto (en este proyecto usa: scripts/append_bitacora.sh <<'EOF' ... EOF):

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

---
8. Termina respondiendo al usuario con ese mismo resumen.
```
