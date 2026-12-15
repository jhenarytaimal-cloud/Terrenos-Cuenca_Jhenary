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

### Laboratorio de depuración
En Modelo predictivo se incluye una comparación de Tukey en Y, superficie, precio/m², ambos ejes y residuos, además de la distancia de Cook. Los filtros son temporales y se aplican al modelo únicamente mediante la casilla correspondiente. La tabla de escenarios incluye una regresión log-log exploratoria y una segmentación por zona y parroquia. La validación usa la misma partición reservada sin excluir registros de evaluación; los criterios de depuración se estiman solo con entrenamiento. El R² de ajuste no debe usarse aisladamente para elegir un criterio ni justificar eliminar ofertas válidas.

## Laboratorio de Estadística Analítica

La página `laboratorio.html` complementa las páginas existentes. Accesible desde Inicio, Estadística y Modelo predictivo. Conserva los 195 registros originales y la cartografía. La selección de muestra en cada página es independiente.

- Guías informativas por indicador, centro, dispersión, posición, forma y relación lineal. Cuantiles individuales por interpolación tipo 7; momentos de forma normalizados por la desviación seleccionada (convención de clase); no se realiza una prueba de normalidad.
- Media ponderada de precio unitario: peso = superficie, cuando corresponda. Muestral: n−1; poblacional: n. Los pares incompletos se omiten. CV no definido con media cero; si es negativa, se usa el valor absoluto y se advierte sobre la interpretación; correlación no definida con varianza cero.
- Frecuencias por número o amplitud de intervalos, último intervalo cerrado en ambos extremos; las estimaciones agrupadas usan marcas de clase e interpolación. La moda agrupada se deja indefinida si las clases tienen amplitudes diferentes o empate modal.
- Comparaciones por ubicación, zona y condiciones, con muestra, valores extremos y criterio configurable; los resultados son descriptivos.
- Depuración Tukey opcional sobre la variable descriptiva seleccionada. Boxplots antes/después con escala común; se conservan los datos originales. Regresión flexible X/Y, curvas de costo y comparación antes/después. La superficie 3D original y las técnicas adicionales de depuración se mantienen en Modelo predictivo.
- Calculadora manual de datos simples, agrupados, ponderados y pareados, con sustituciones numéricas. No modifica datos del proyecto. Usa punto decimal y NA para faltantes.
- Referencia docente: [StatisticsHUB — Ing. Rodrigo Guamán](https://rodrigoguaman.github.io/statisticsHUB.github.io/).

El laboratorio es estático (HTML, CSS y JavaScript, sin dependencias externas nuevas). Para actualizar GitHub Pages, reemplaza los archivos del repositorio con el contenido del ZIP y conserva main / raíz. Los resultados agrupados se distinguen de los exactos; las advertencias de curvatura son heurísticas y no una prueba formal. Las recomendaciones no constituyen tasación ni garantizan una venta.

## Interpretaciones visibles en las páginas principales
- Estadística: correlación de Pearson y covarianza al pie de la dispersión (si se elige escala log, también se muestra la referencia lineal sin transformación); panel de asimetría Pearson I/II, sesgo, curtosis y exceso con selector de variable; interpretación del diagrama de caja global y por ubicación.
- Modelo predictivo: lectura de signos de residuos, MAE, mediana de errores absolutos, RMSE y error individual máximo, comparación por terciles del eje de estimación. La detección de curvatura o cambios de dispersión es exploratoria, no una prueba formal de heterocedasticidad.
- Laboratorio: interpretación de ambos boxplots (la selección original y la filtrada), y diagnóstico de residuos según el par de variables seleccionado. Los nuevos accesos están presentes en la navegación principal.

## Laboratorio complementario y sesión
El laboratorio se abre desde el desplegable «Herramientas complementarias» de Estadística o Modelo predictivo. No forma parte de la navegación principal fuera de su página. La selección de muestra, capas, percentiles, frecuencias, parámetros, comparaciones y calculadora se conservan en sessionStorage en la misma pestaña; se reconstruyen los resultados desde las entradas guardadas. No se transmiten las entradas a un servidor. Al cerrar la pestaña se termina la sesión (sujeto al comportamiento de restauración del navegador); si el almacenamiento está deshabilitado, no se puede recuperar el estado. La base original no cambia.

### Consulta matemática y lectura desplegable
Las interpretaciones y las guías por categoría se presentan en paneles nativos desplegables, cerrados inicialmente. Los indicadores y gráficos no se ocultan. Las fórmulas se generan con MathML local, con sumatorias, radicales y fracciones completas; funcionan sin CDN. La convención muestral o poblacional del laboratorio actualiza las fórmulas y cálculos correspondientes. El cálculo manual de pares incorpora una tabla de productos, desviaciones y residuos, así como sustituciones numéricas.

### Revisión final según el formulario y StatisticsHUB
Se mantienen como predeterminados los cuantiles tipo 7 de R y los momentos estandarizados con s, como en el HUB. La calculadora permite elegir la posición k(n+1)/100 (tipo 6, con extremos acotados) del formulario y la convención poblacional para los cocientes de momentos. Se incluye Sturges, momentos agrupados, curtosis y fórmulas de regresión desarrolladas en términos de las sumatorias originales, sin depender de Sxx/Sxy. Las estimaciones para datos agrupados son aproximadas.
