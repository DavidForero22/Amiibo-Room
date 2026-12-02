# Auditoría de diseño y rediseño "la web es la habitación"

Fecha: 2 de diciembre de 2026.

**Estado en una línea:** el cambio de nombre está hecho en el sitio; el rediseño existe **solo como prototipo** (`docs/mockups/`). El código del sitio no tiene todavía nada del rediseño. El trabajo está en pausa.

## Cómo retomarlo

1. Abrir `docs/mockups/prototipo-habitacion.html` (necesita conexión para las fotos).
2. Para probarlo en el móvil, en la misma red wifi: `npm run dev -- --host`, abrir la dirección "Network" y añadir `/docs/mockups/prototipo-habitacion.html`. Cerrar el servidor al terminar.
3. Seguir por "Orden de trabajo propuesto", al final.

## Decisiones tomadas

### Nombre: "Amiibo Room"

El diseño (una habitación de coleccionista) no tenía relación con "Amiibo Safari". Con el nombre nuevo, la habitación queda justificada. "Amiibo" es marca de Nintendo, así que el aviso de proyecto no oficial debe conservarse.

### La web entera es la habitación

Sustituye a la dirección anterior (mejorar la habitación dentro de las dos páginas actuales).

- La habitación ocupa la web; la colección es un **panel lateral** que se abre con un botón.
- El usuario **coloca, intercambia y deja en el suelo** sus figuras.
- Si se suelta una figura en el aire, **cae** al suelo. Sin físicas ni lanzamientos: las figuras son fotos planas.
- Todo lo que se hace arrastrando se puede hacer también **tocando** (figura y destino) o con teclado.
- Hay **Deshacer** y **Ordenar**.
- Se mantienen el mundo visual (verde botella, nogal, latón, roble, cobalto), día y noche, la caja de regalo, la espera de 2 horas, las notificaciones y el confeti.

### Composición

Habitación de frente de 1600×900, con tres muebles y 25 huecos, más el suelo.

| Bloque | Contenido | Huecos | Franja horizontal (px) |
|---|---|---|---|
| Estantería | 3 × 3 | 9 | 0 a 525 |
| Baldas | 2 baldas y aparador, 4 columnas | 12 | 525 a 1135 |
| Rincón | Estantería pequeña de 2 × 2, ventana y lámpara | 4 | 1135 a 1600 |

El reloj va arriba en el centro y las luces sobre la estantería grande.

### Comportamiento según la pantalla

| Pantalla | Comportamiento |
|---|---|
| Escritorio | Habitación completa; se decora directamente. Botones Mirar y Decorar |
| Móvil en vertical | Habitación completa solo para mirar; al tocar un mueble se amplía y se decora. Con ‹ › se cambia de mueble sin perder la figura seleccionada |
| Móvil en horizontal | Habitación completa; se decora directamente. Botones en una columna a la izquierda |

En vertical hay un aviso descartable que invita a girar el móvil. **No se obliga** a girarlo: iPhone no permite forzarlo y limitaría la accesibilidad.

Probado por el autor en horizontal: se decora bien.

### 2D, no 3D en tiempo real

Las figuras son fotos planas y en una sala 3D parecerían cartones. Si se usa Blender, es solo para **renderizar el fondo** como imagen; las figuras siguen siendo elementos de la página.

### Opciones descartadas

- Direcciones iniciales: A (cuaderno de campo) y C (centro de paquetería).
- Maquetas de vitrina de frente: pared de baldas, aparador y rincón con hornacina (`docs/mockups/habitacion-frontal.html`). Enseñaban pocas favoritas.
- Móvil con desplazamiento lateral, o con la habitación repartida en tres pantallas.

## Fondo en Blender

La versión renderizada **gustó** y la intención es iterarla. Falta confirmar que será el fondo definitivo.

- Los renders de `docs/mockups/blender/` corresponden a la **composición anterior** (5 columnas, sin estantería pequeña): hay que rehacerlos. El prototipo ya no los usa.
- La escena `AmiiboRoom` se creó en un archivo sin guardar. Solo existe si se guardó el `.blend`.
- Fijar primero la composición y después embellecer: los huecos deben coincidir con las baldas dibujadas.
- Basta **un diseño** para escritorio y móvil.
- Renderizar **más ancho que 16:9** (pared y suelo recortables a los lados) y con **más resolución**, para que el zoom móvil se vea nítido.
- Dos versiones, día y noche. En la prueba, de noche la estantería quedaba demasiado oscura y las figuras parecían pegadas.
- Los muebles fundidos en el fondo no se podrán mover. Si más adelante se quieren muebles móviles, habrá que renderizarlos por separado.

## Qué tiene el prototipo y qué no

| Incluido | Falta |
|---|---|
| Colocar, intercambiar, suelo, deshacer, ordenar | Mover o añadir muebles |
| Panel con búsqueda por nombre | Filtro por saga, orden, favoritas y ficha de cada figura |
| Día y noche | Animaciones de ambiente |
| Regalo de prueba inmediato | Espera de 2 horas, notificaciones, revelación y confeti |
| Guardado en el navegador | Exportar, importar y vaciar |
| Textos en español | Inglés, selector de idioma y reducir animaciones desde el menú |
| Hasta 30 figuras de prueba (16 sin la API) | El catálogo real |

## Auditoría original: estado de cada problema

El sitio actual no presenta el AI-Slop clásico (degradados morados, glassmorphism en tarjetas, tipografías genéricas, formas flotantes o hero centrado). Puntuación heurística (Nielsen, a juicio del revisor): **26/40**. Se revisaron las dos páginas a 1440×900 y 390×844, en claro y oscuro, con 22 figuras. No se probaron errores, borrado ni importación; no se usaron subagentes ni el detector de `impeccable`.

Se conservan las tipografías Anybody y Atkinson Hyperlegible, el cobalto como color de acción, la pantalla de revelación, los controles nativos y los objetivos táctiles de 44 px o más.

| Nº | Problema (sitio actual) | Con el rediseño | Estado |
|---|---|---|---|
| 1 | Figuras diminutas en la habitación (28 px en móvil) | Habitación de frente; zoom y modo horizontal | Resuelto en el prototipo |
| 2 | La colección queda escondida (empieza a 970 px) | Una sola habitación y panel lateral | Resuelto en el prototipo |
| 3 | No se ve el progreso ("22 de 258") | Contador de figuras y avance por saga | **Pendiente**: decidir dónde va |
| 4 | Registro de 22 cajas idénticas | La habitación lo sustituye como vista principal | **Pendiente**: llevar filtros y ficha al panel |
| 5 | Adornos de utilería (tornillos, etiqueta perforada) | Controles claros fuera de la escena | Aplicado en el prototipo |
| 6 | El tiempo aparece repetido tres veces | Un solo contador dentro de la habitación | **Pendiente** |
| 7 | Cabecera de 101 px en móvil | Barras propias de cada orientación | **Parcial**: faltan idioma, avisos y menú |
| 8 | Fallos en la revelación | Correcciones puntuales | **Pendiente** |
| 9 | Microinteracciones | Ajustes de movimiento | **Pendiente** |

### Detalle de lo pendiente

**3. Progreso.** Solo cifras, sin mostrar figuras no obtenidas. Candidatos: la cabecera del panel o el espacio libre de la vista vertical.

**6. Contador.** Un único contador donde llega el regalo; debe seguir anunciándose a lectores de pantalla.

**8. Revelación.**

- Doble punto ("Super Mario Bros.."): `reveal.desc` añade un punto a una serie que ya termina en punto.
- Scroll lateral en móvil: el diálogo mide 358 px y su contenido 465 px, porque `.reveal-spot` sobresale.
- Quitar la caja con borde de la descripción, que parece una alerta.
- Cambiar "Aceptar" por un texto que diga qué hace. Con la habitación única podría ser "Colocar en mi habitación".

Los dos primeros son fallos del sitio actual y se pueden corregir sin esperar al rediseño.

**9. Movimiento.** `.btn:active` con `transform: scale(0.97)`. Si se conserva la carta de detalle: quitar el giro al pasar el cursor, limitar `.tile-card:hover .tile-figure` a `@media (hover: hover)` y abrir la ficha en 200 a 300 ms.

## Por decidir

- [ ] ¿Se confirma el fondo de Blender?
- [ ] ¿Qué significa "favorita" ahora? Propuesta sin confirmar: se exhibe lo que se coloca y el corazón queda para filtrar.
- [ ] ¿Qué pasa con la ruta `/unlock`? El regalo pasa a llegar a la habitación; afecta al SEO y a las miniaturas sociales.
- [ ] ¿Cómo se ve una cuenta nueva, con la habitación casi vacía?
- [ ] ¿Qué pasa cuando haya más figuras que huecos?

Ideas no aprobadas:

- [ ] Muebles que se desbloquean al reunir figuras.
- [ ] Sello de obtención con número, fecha y hora.
- [ ] Señales en la habitación durante la espera, sin desvelar la figura.
- [ ] Confeti con formas de la habitación.
- [ ] Exportar un póster de tu habitación.
- [ ] Hitos por saga y diario cronológico.

## Riesgos y avisos técnicos

- **`amiiboapi.org` puede no responder.** Ocurrió durante las pruebas del 2 de diciembre de 2026. El sitio guarda el catálogo 24 horas; pasado ese plazo, o sin copia previa, no se puede desbloquear mientras siga caída. Conviene prever una copia de respaldo.
- **Guardar posiciones** relativas a la habitación (hueco o coordenadas de la escena), no en píxeles de pantalla, e incluirlas en exportar e importar. Toca la capa de datos, que `PRODUCT.md` asigna a otro frente de trabajo.
- **Rendimiento:** medir con muchas figuras y fondos grandes en un móvil modesto.
- **Táctil:** las pruebas hechas con el navegador usaron ratón o eventos simulados; el tacto solo lo ha probado el autor.
- **Móvil en horizontal:** las figuras miden unos 60 px como máximo; las barras del navegador pueden reducirlas.
- **Documentos desfasados:** `PRODUCT.md` (describe dos rutas), `DESIGN.md`, `.impeccable/design.json` y `.impeccable/surfaces/` describen la habitación isométrica y el registro.

## Cambio de nombre (hecho)

"Amiibo Room" está aplicado en los textos en inglés y español, el título y el manifiesto, el README, `PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`, los avisos de terceros, el nombre del paquete y el archivo que se exporta.

Las claves de `localStorage` están en `src/storageKeys.ts` con el prefijo `amiibo-room:7b8ce5f9:`. `index.html` repite la clave del tema como texto: hay que cambiar ambas a la vez. No hay migración de claves antiguas porque el proyecto está en desarrollo.

## Pendientes manuales (los cambia el autor)

- [ ] **URL de producción.** Sigue siendo `https://amiibofinder.vercel.app`. Cuando exista el dominio nuevo, cambiarla en:
  - `src/seo/pages.ts` (`SITE_URL`)
  - `public/robots.txt`
  - `public/sitemap.xml` (dos direcciones)
- [ ] **Colecciones al cambiar de dominio.** `localStorage` no pasa de un dominio a otro. Si para entonces hay usuarios, avisarles de que exporten su colección.
- [ ] **Proyecto en Vercel.** Renombrarlo o añadir el dominio nuevo antes de tocar la URL.
- [ ] **Repositorio en GitHub.** Sigue como `Amiibo-Finder`. Al renombrarlo, actualizar el remoto local (`git remote set-url origin <url>`).
- [ ] **URL de clonado del README.** Usa `your-username/amiibo-room`, que es un texto de ejemplo: poner la dirección real.
- [ ] **Carpeta local.** Sigue como `Amiibo-Finder` (opcional).
- [ ] **GIF del README.** `src/assets/docs/collection-showcase.gif` y `unlock-showcase.gif` muestran un diseño antiguo. Grabarlos tras el rediseño.
- [ ] **Disponibilidad de "Amiibo Room".** La búsqueda previa fue de "My Amiibo Room". Comprobar el nombre corto, el dominio y las marcas registradas.
- [ ] **Commit de `docs/mockups/`.** Sigue sin versionar.

## Orden de trabajo propuesto

1. ~~Cambio de nombre.~~ Hecho.
2. Corregir el doble punto y el scroll lateral de la revelación (se puede hacer ya).
3. Resolver las preguntas de "Por decidir" y fijar la composición.
4. Rehacer el fondo en Blender sobre esa composición.
5. Llevar la habitación al sitio: escena, huecos, guardado, exportar e importar.
6. Integrar el regalo con su espera, la revelación, el contador y el progreso.
7. Completar el panel (filtros, orden, favoritas, ficha) y los ajustes de cada orientación.
8. Actualizar `PRODUCT.md` y `DESIGN.md`.
