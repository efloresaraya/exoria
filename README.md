# NoxdrIA — sitio web

Sitio estático de una sola página (HTML + CSS + JS en `index.html`), listo para GitHub Pages.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub:
   - `TU_USUARIO.github.io` → el sitio quedará en `https://TU_USUARIO.github.io`
   - u otro nombre (p. ej. `noxdria`) → quedará en `https://TU_USUARIO.github.io/noxdria`
2. Sube `index.html` (y este README) a la rama `main`.
3. En el repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`.
4. Espera 1–2 minutos y abre la URL.

```bash
git init && git add . && git commit -m "Sitio NoxdrIA"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

## Qué personalizar

Busca en `index.html`:

- **Equipo**: tarjetas de Antonio y Emilio en la sección `#equipo`.
- **Contacto**: botones a los LinkedIn de los fundadores y al GitHub, en la sección `#contacto`.
- **Servicios**: las seis tarjetas de la sección `#servicios`.
- **Colores**: variables `--accent` y `--accent-2` al inicio del `<style>`.

## Dominio propio (opcional)

Si compran un dominio (p. ej. `noxdria.cl`), agrega un archivo `CNAME` con el dominio y configúralo en **Settings → Pages → Custom domain**.
