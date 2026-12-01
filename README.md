# Mapa Interactivo: Ecosistema Google × Antigravity

Mapa web interactivo desarrollado en HTML, CSS y JavaScript puro (sin dependencias ni compilación) que visualiza **67 productos del ecosistema de Google** y detalla cuáles están integrados en **Google Antigravity**.

## Características principales

- **Mapa Orbital Interactivo (SVG con Zoom y Pan):**
  - **Vista por Órbita Antigravity:** agrupa los productos en 4 niveles concéntricos:
    1. **Nativo en Antigravity** (azul)
    2. **Plugins Oficiales de Google** (verde)
    3. **Integración Parcial / Partners** (amarillo)
    4. **No incluidos aún** (gris)
  - **Vista por Categoría Google:** agrupa los productos alrededor de sus 7 familias principales (IA & Ciencia, Workspace, Cloud & Dev, Búsqueda & Web, Consumo, Hardware & SO, Marketing & Negocios) mostrando la cobertura de Antigravity en cada área.
- **Vista Explorador (Tarjetas):** grilla ordenada por nivel de integración para lectura rápida.
- **Panel Inspector:** ficha técnica de cada producto con su rol en Antigravity, capacidades clave e **ID oficial del plugin** listo para copiar.
- **Filtros combinables + Búsqueda instantánea:** filtra por estado, categoría o palabras clave.
- **Exportación a CSV** y **Modo Oscuro / Claro**.

## Cómo usarlo localmente

Solo abre `index.html` directamente en tu navegador (funciona con doble clic sin necesidad de servidor).

## Publicar en GitHub Pages

1. Crea un repositorio público en GitHub (por ejemplo, `mapa-google-antigravity`).
2. Sube los archivos `index.html`, `styles.css`, `data.js`, `app.js` y `README.md`.
3. En GitHub, ve a **Settings → Pages → Source: Deploy from a branch (`main` / `/root`)**.
4. En pocos segundos tendrás la URL pública lista para compartir.
