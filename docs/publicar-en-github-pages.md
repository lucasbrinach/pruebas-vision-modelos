# Publicar el experimento con GitHub Pages

El sitio ya está listo en la raíz del repositorio: `index.html`, `assets/`,
`data/experimentos.json`, las imágenes en `Revisar/` y `.nojekyll`.

## 1. Volver público el repositorio

GitHub Pages gratuito requiere que el repositorio sea público (en repos privados
normalmente hace falta un plan de pago).

1. Entra a los ajustes del repositorio:
   <https://github.com/lucasbrinach/pruebas-vision-modelos/settings>
2. Baja hasta la sección **Danger Zone** (al final de la página).
3. En **Change repository visibility**, pulsa **Change visibility** → **Make public**.
4. Confirma escribiendo el nombre del repositorio y sigue las indicaciones de GitHub
   (puede pedir autenticación en dos pasos).

## 2. Activar GitHub Pages

1. Entra a los ajustes de Pages:
   <https://github.com/lucasbrinach/pruebas-vision-modelos/settings/pages>
2. En **Build and deployment** → **Source**, elige **Deploy from a branch**.
3. En **Branch**, selecciona **main**.
4. En la carpeta, selecciona **/ (root)** (la raíz del repositorio, no `/docs`).
5. Pulsa **Save**.
6. Espera 1–3 minutos a que termine el despliegue. La URL aparecerá en esa misma
   página y será:

   **<https://lucasbrinach.github.io/pruebas-vision-modelos/>**

## 3. Comprobar y actualizar

- La primera vez puede tardar unos minutos; si aparece un 404, espera y recarga.
- En la pestaña **Actions** del repositorio se ve el flujo `pages build and deployment`.
- El archivo `.nojekyll` evita que GitHub Pages procese el sitio con Jekyll.
- Cada `git push` a `main` reconstruye la web automáticamente.
- Para nuevos experimentos:
  1. Agrega la entrada al final de `bitacora.md` (append-only).
  2. Ejecuta `python3 scripts/generar_datos.py`.
  3. Haz `git add`, `git commit` y `git push`.
  4. En unos minutos el sitio publica los resultados nuevos.

## Alternativa opcional con GitHub CLI

Si tienes `gh` autenticado con permisos de administrador del repositorio:

```bash
gh repo edit lucasbrinach/pruebas-vision-modelos \
  --visibility public --accept-visibility-change-consequences

gh api -X POST repos/lucasbrinach/pruebas-vision-modelos/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

Las instrucciones de la interfaz web son suficientes y no requieren instalar nada.
