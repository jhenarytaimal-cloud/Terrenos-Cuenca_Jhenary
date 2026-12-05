# Observatorio de Terrenos — Cuenca y Santa Isabel

Proyecto académico | Estadística Analítica | Universidad de Cuenca

## Abrir y revisar
Descomprimir la carpeta. En Visual Studio Code: Archivo > Abrir carpeta > seleccionar Terrenos-Cuenca. Abrir index.html en el navegador (o usar la extensión Live Server opcional). No se requiere Node.js, Python ni servidor para ejecutar esta versión. Los recursos se cargan mediante rutas relativas.

## Archivos
- index.html: sitio para el comprador; mapa, filtros, comparador, condición y valor referencial.
- estadistica.html: laboratorio estadístico; indicadores, gráficos, comparación por parroquia, regresión y metodología.
- style.css: diseño responsivo y colores.
- app.js: filtros, estadísticas, mapa, gráficos y valoración.
- data.js: 195 observaciones de TERRENOSFINAL4, sin nombres personales; X calculado como precio/superficie. Los enlaces de fuentes son referencias, no disponibilidad comprobada.
- geometry.js: polígonos simplificados de las 36 parroquias de Cuenca. Datos censales 2022 derivados del archivo sectores-cuenca.geojson del proyecto poblacion-cuenca; se agruparon por código de parroquia urbana o rural y disolvieron polígonos con GDAL/OGR. No constituyen límites catastrales.
- .nojekyll: permite publicar archivos estáticos directamente.

## Publicar en GitHub Pages (rama main)
1. Crear un repositorio público, por ejemplo terrenos-cuenca. No iniciar con archivos si vas a subir esta carpeta mediante Git.
2. Subir el contenido de esta carpeta (no el archivo ZIP), con index.html en la raíz del repositorio.
3. En GitHub: Settings > Pages > Build and deployment > Source: Deploy from a branch > Branch: main > folder: / (root) > Save.
4. Esperar la publicación. El enlace tendrá forma https://TU-USUARIO.github.io/terrenos-cuenca/.
   Para un sitio raíz, el repositorio debe llamarse TU-USUARIO.github.io (exactamente el nombre de usuario de GitHub seguido de .github.io).

No se necesita crear la carpeta .github ni un workflow si se usa Deploy from a branch. No subir contraseñas ni hojas originales con nombres personales.

## Criterios y limitaciones
La condición favorable exige servicios básicos, alcantarillado y topografía plana. Media ponderada: W = superficie. Regresión exploratoria sobre ln(superficie), con R², EMC y J. No equivale a una tasación validada. Se preservan los 195 registros, incluidas posibles coincidencias de anuncios; precios recalculados a partir de precio total y superficie. Santa Isabel es otro cantón y se presenta como marcador de referencia de cabecera y como filtro externo (no como parroquia de Cuenca). No se ha modelado el límite cantonal de Santa Isabel.

## Fuentes
- Base académica: TERRENOSFINAL4.xlsx, hoja TERRENOSFINAL4.
- Cartografía derivada: https://github.com/wf-farez/poblacion-cuenca (sectores-cuenca.geojson, censo 2022).
- Ubicación de referencia Santa Isabel: https://mapcarta.com/es/19648514.
- Guía oficial de GitHub Pages: https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site.
