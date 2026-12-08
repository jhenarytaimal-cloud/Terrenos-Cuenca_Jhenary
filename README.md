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


## Versión 3 — laboratorio de modelos
- `modelos.html` y `modelos.js`: regresión lineal interactiva, Cov(X,Y) muestral, Pearson, R² óptimo y manual, EMC y J. Selección de X (superficie o ln de superficie), Y (precio total o unitario), filtros de rango y exclusión temporal opcional de atípicos de Y.
- Intercepto y pendiente con límites editables y controles deslizantes; rectas, curvas condicionadas de costo y superficie 3D / mapa de calor. Ajuste óptimo por mínimos cuadrados; R² manual puede ser negativo.
- Gráficas descriptivas: puntos y atípicos identificables por ID, precio, superficie, ubicación y condición; histograma y frecuencia acumulada muestran frecuencias al interactuar. Los datos no se modifican.
- En GitHub Pages, subir los archivos de esta versión a la raíz de la rama main. Los enlaces son relativos, sin dependencias externas. 

## Versión 4 — refinamiento visual
- Superficie 3D con rotación por arrastre, inclinación, zoom y controles de cámara. Se conserva la selección directa de parámetros y el mapa de calor.
- Paleta secuencial verde agua y azul en mapa y tarjetas. Créditos del docente en las tres páginas.
- Se retiran los bloques visibles de metodología y fórmulas; los cálculos no cambian.

## Versión definitiva · Atlas 3D

- `index.html`: entrada territorial interactiva, animaciones por desplazamiento y acceso a los tres apartados.
- `terrenos.html`: explorador para compradores, mapa, filtros y simulador.
- `estadistica.html`: análisis bivariado de X = superficie (m²), Y = precio total (USD); tablas descriptivas, frecuencias marginales, tabla cruzada, mediana por intervalo, covarianza, Pearson, R², interpretación y conclusiones actualizadas por filtros. Conserva la estadística complementaria del precio por m².
- `modelos.html`: regresión, recta ajustable, error y superficie de costo 3D.
- `theme.js`: tema claro/oscuro persistente en todas las páginas; respeta preferencias de movimiento reducido.
- `atlas.js`, `atlas.css`: visualización introductoria.
- `bivariado.js`: análisis de las observaciones pareadas, exportación CSV de selección. Intervalos de cuartiles de la muestra original, con límites inclusivos a la derecha; no se eliminan atípicos.
- Se conserva la base de 195 ofertas y la cartografía de la versión anterior.

### Publicación en GitHub Pages
Descomprime el ZIP, abre la carpeta Terrenos-Cuenca en VS Code, revisa `index.html` con Live Server, y sube **todos los archivos dentro de la carpeta** a la raíz del repositorio existente. Reemplaza los archivos anteriores. GitHub Pages continúa con la rama main / raíz; no hace falta volver a configurar Pages. El archivo `terrenos.html` contiene el explorador anterior.

## Auditoría de la rúbrica (10 puntos)
La navegación mantiene Estadística descriptiva separada de Modelo predictivo.
- Variables X (metraje) e Y (precio total), covarianza muestral y Pearson con interpretación: sección Asociación.
- Dispersión, ecuación óptima, pendiente, intercepto y R²: sección Regresión.
- Error medio cuadrático (EMC = promedio de los residuos cuadrados), RMSE y diagnóstico: sección Residuos. Se contrasta el ajuste actual con el óptimo y se muestra una gráfica interactiva de residuos frente a estimaciones, los mayores errores y un chequeo interno entrenamiento/evaluación agrupado por ubicación, metraje y precio idénticos.
- Función de costo J = EMC / 2: sección Costo, controles θ₀ y θ₁, curvas, superficie 3D, mínimo global.
- Conclusiones estadísticas y recomendación al comprador: sección Conclusiones.
- Se conserva el dashboard de compradores, los datos originales, Atlas 3D y tema claro/oscuro.

## Navegación y diseño final
La navegación principal permanece centrada y fija en la parte superior. El índice lateral numera las secciones de cada dashboard, resalta la sección visible y se convierte en un menú desplegable en pantallas estrechas. Los cálculos, datos, filtros y conclusiones de la auditoría anterior no se modificaron.
