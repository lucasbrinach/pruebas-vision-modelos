# Pruebas de visión en modelos

**¿Pueden los modelos conectados a OpenCode ver y analizar imágenes?**

Este repositorio contiene un experimento reproducible para comprobarlo: las mismas
cuatro imágenes en cuatro formatos, el mismo protocolo y un registro append-only con
lo que cada modelo vio, describió o reportó como fallo.

## Ver los resultados

**Sitio interactivo (GitHub Pages):** https://lucasbrinach.github.io/pruebas-vision-modelos/

El sitio muestra el resumen, los gráficos, la matriz modelo × imagen, la cronología,
las tarjetas con el análisis de cada modelo y el comparador de las cuatro imágenes.
Es estático (HTML, CSS y JS) y se genera a partir de `bitacora.md`.

## Resultados de la sesión

Sesión del **16 de diciembre de 2026** en Ciudad de México.

| Modelo | Ruta / proveedor | Resultado | Imágenes vistas |
| --- | --- | --- | --- |
| DeepSeek V4.1 Flash | Command Code vía API a OpenCode | Cumplió | 4/4 |
| Muse Ember 1.1 | Command Code vía API a OpenCode | Cumplió | 4/4 |
| Big Pickle | OpenCode | No cumplió | 0/4 |
| Nemotron 3.5 Super VL Free | OpenCode | Cumplió | 4/4 |
| Iceman Free | OpenCode | No cumplió | 0/4 |
| MiniMax-M2.5 | Command Code vía API a OpenCode | No cumplió | 0/4 |

- **6 modelos probados**, **4 imágenes**, **4 formatos**: PNG, JPEG, JPG y WebP.
- **50% Cumplió** (3 modelos describieron las 4 imágenes) y **50% No cumplió**
  (3 modelos no tienen soporte de entrada de imágenes y lo reportaron).
- **0 resultados parciales** en esta sesión.

> El experimento se ejecutó con **Zed + OpenCode**. Algunos modelos llegan desde
> **Command Code vía API a OpenCode**. Aquí importa el comportamiento del modelo:
> si puede ver las imágenes y describirlas, o si no puede abrirlas.

## Cómo funciona la prueba

1. En una sesión nueva de **Zed + OpenCode** se escribe solo `iniciar`.
2. El modelo localiza las cuatro imágenes de `Revisar/`, detecta sus formatos y las
   abre con sus propias herramientas.
3. Describe brevemente cada imagen. Si no puede verla, debe escribir
   `No pude ver...` y explicar el motivo; no se inventan resultados.
4. Al terminar agrega **una entrada al final de `bitacora.md`** con:
   - fecha y hora de inicio en `America/Mexico_City`,
   - nombre y versión del modelo,
   - nivel de éxito (`Cumplió`, `Cumplió parcial` o `No cumplió`),
   - análisis por imagen con número y formato.

Reglas completas del protocolo: [`AGENTS.md`](AGENTS.md) y versión portátil en
[`PROMPT_INICIAR.md`](PROMPT_INICIAR.md).

## Estructura del repositorio

| Ruta | Qué es |
| --- | --- |
| [`index.html`](index.html) | Página principal del sitio publicado. |
| [`assets/`](assets) | CSS, JS, icono y paleta de colors (`palette-vintage.scss`, `theme.css`). |
| [`data/experimentos.json`](data/experimentos.json) | Datos del sitio, generados desde la bitácora. |
| [`Revisar/`](Revisar) | Las cuatro imágenes de prueba. |
| [`bitacora.md`](bitacora.md) | **Registro oficial de experimentos** (append-only). |
| [`AGENTS.md`](AGENTS.md) | Memoria operativa: protocolo, prohibiciones y formato para cualquier modelo. |
| [`PROMPT_INICIAR.md`](PROMPT_INICIAR.md) | Prompt portátil del experimento. |
| [`scripts/generar_datos.py`](scripts/generar_datos.py) | Regenera `data/experimentos.json` desde `bitacora.md`. |
| [`scripts/append_bitacora.sh`](scripts/append_bitacora.sh) | Helper para agregar entradas al final de la bitácora sin leerla. |
| [`docs/publicar-en-github-pages.md`](docs/publicar-en-github-pages.md) | Pasos para publicar el sitio en GitHub Pages. |
| [`docs/bitacora-sesion.md`](docs/bitacora-sesion.md) | Bitácora de configuración del proyecto (no contiene resultados de experimentos). |

## Cómo agregar nuevas pruebas

1. Agrega la nueva entrada **al final** de `bitacora.md` usando el formato de
   `AGENTS.md`. No edites ni borres entradas anteriores.
2. Regenera los datos del sitio:

   ```bash
   python3 scripts/generar_datos.py
   ```

3. Publica los cambios:

   ```bash
   git add bitacora.md data/experimentos.json docs/bitacora-sesion.md
   git commit -m "docs: registra nuevo experimento"
   git push origin main
   ```

4. GitHub Pages actualiza automáticamente el sitio en unos minutos con los nuevos
   resultados y gráficos recalculados.

### Vista previa local (opcional)

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000/` en el navegador. No funciona abriendo `index.html`
directamente con `file://`, porque el navegador necesita cargar el JSON por HTTP.

## Créditos y contexto

- **Entorno de ejecución:** Zed + OpenCode.
- **Ruta de algunos modelos:** Command Code vía API a OpenCode.
- **Paleta del sitio:** [coolors.co «me gusta vintage»](https://coolors.co/f4f1de-e07a5f-3d405b-81b29a-f2cc8f), conservada en
  `assets/css/palette-vintage.scss` y aplicada con tokens en `assets/css/theme.css`.
- **Sitio publicado:** https://lucasbrinach.github.io/pruebas-vision-modelos/
