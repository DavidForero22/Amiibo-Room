# Auditoría de diseño: AI-Slop, problemas y soluciones

Fecha: 2 de diciembre de 2026. Estado: **cambio de nombre y claves de `localStorage` hechos**. Los 9 problemas de diseño siguen **pendientes**.

## Decisión principal: el proyecto pasa a llamarse "Amiibo Room"

El problema de fondo era que el diseño (una habitación de coleccionista) no tenía relación con el nombre "Amiibo Safari". Con el nuevo nombre, la habitación queda justificada.

Consecuencias:

- Se **mantiene** el mundo visual: verde botella, nogal, latón, roble, cobalto y los temas de día y noche.
- Se **descartan** las direcciones A (cuaderno de campo) y C (centro de paquetería).
- Se adopta la dirección **B**: evolucionar la habitación, con las figuras más grandes y menos adornos de utilería.
- Se mantienen la caja de regalo, la espera de 2 horas, las notificaciones y el confeti.

El nombre nuevo resuelve la temática, pero **no** los problemas de la lista siguiente.

Se eligió la versión corta de "My Amiibo Room". La disponibilidad de "Amiibo Room" está por comprobar (ver los pendientes manuales). "Amiibo" es marca de Nintendo, así que el aviso de proyecto no oficial del pie debe conservarse.

## Diagnóstico general

El sitio no presenta el AI-Slop clásico: no hay degradados morados, glassmorphism en tarjetas, tipografías genéricas, formas decorativas flotantes ni hero centrado. Puntuación heurística (Nielsen, a juicio del revisor): **26/40**.

Alcance de la revisión: las dos páginas a 1440×900 y 390×844, en claro y oscuro, con 22 figuras de prueba. Los estados de error, el borrado y la importación no se probaron. No se usaron subagentes ni el detector automático de `impeccable`.

### Qué se conserva

- La habitación y el modo noche con la lámpara.
- Las tipografías Anybody y Atkinson Hyperlegible.
- El cobalto como único color de acción.
- La pantalla de revelación.
- Los controles nativos, los objetivos táctiles de 44 px o más y el soporte para reducir animaciones.

## Problemas y soluciones

Prioridad: **P1** importante, **P2** menor.

| Nº | Prioridad | Problema | Solución |
|---|---|---|---|
| 1 | P1 | Figuras diminutas en la habitación | Habitación de frente |
| 2 | P1 | La colección queda escondida | Escena compacta en Colección |
| 3 | P1 | No se ve el progreso | Contador de figuras |
| 4 | P2 | Registro uniforme | Estantería agrupada |
| 5 | P2 | Adornos de utilería | Menos objetos simulados |
| 6 | P2 | Tiempo repetido | Un solo contador |
| 7 | P2 | Cabecera alta en móvil | Navegación inferior |
| 8 | P2 | Fallos en la revelación | Correcciones puntuales |
| 9 | P2 | Microinteracciones | Ajustes de movimiento |

### 1. Figuras diminutas en la habitación

- **Problema:** en móvil miden unos 28 px de ancho. Se amontonan en diagonal, las filas se pisan y la tercera balda queda vacía.
- **Solución:** dibujar la habitación **de frente** en lugar de isométrica, con una pared, baldas anchas, suelo, ventana y lámpara.
- **Cambio visual:** figuras de 120 a 220 px en escritorio, apoyadas en la balda, con 3 a 5 favoritas destacadas. En móvil, menos figuras por balda en vez de figuras más pequeñas.
- **Por qué:** la fotografía de la figura es lo mejor del sitio y pasa a ser la protagonista.

### 2. La colección queda escondida

- **Problema:** en escritorio el registro empieza a 970 px, por debajo de una pantalla de 900 px. Las dos rutas parecen la misma página.
- **Solución:** habitación completa en Desbloquear; en Colección, una versión baja (la pared con las baldas).
- **Cambio visual:** en el primer pantallazo de Colección se ven el progreso, las favoritas y la primera fila del registro.
- **Por qué:** cada ruta tiene un papel. Desbloquear es el ritual y Colección es tu habitación ordenada.

### 3. No se ve el progreso

- **Problema:** no aparece "22 de 258" en ninguna parte. `DESIGN.md` describe esa placa, pero no está implementada.
- **Solución:** contador grande de figuras obtenidas y avance por saga.
- **Cambio visual:** `022 / 258` como pieza tipográfica principal de Colección.
- **Por qué:** es un motivo para volver. Solo muestra cifras, no figuras sin obtener.

### 4. Registro uniforme

- **Problema:** 22 cajas verdes idénticas, con el mismo corazón y el mismo icono de información. La favorita solo se distingue por un borde. Los datos están escondidos tras girar la carta.
- **Solución:** figuras sobre baldas continuas, agrupadas por saga o por fecha de obtención.
- **Cambio visual:** sin caja individual; nombre, número y fecha bajo cada figura; la última obtenida, más grande. El detalle se abre en una ficha amplia en lugar de girar la carta.
- **Por qué:** se parece a una habitación que has ido llenando, no a un catálogo.

### 5. Adornos de utilería

- **Problema:** tornillos en el título, agujeros perforados, etiqueta inclinada y una caja distinta para cada dato. "Ir a Desbloquear" parece texto y no un botón.
- **Solución:** los materiales de la habitación se quedan dentro de la escena; la interfaz usa tipografía y controles claros.
- **Cambio visual:** título sin placa, aviso en una línea con un botón visible, sin tornillos ni perforaciones.
- **Por qué:** la personalidad la aportan la habitación y las figuras, no la imitación de objetos en cada control.

### 6. Tiempo repetido

- **Problema:** en Desbloquear el tiempo aparece en el reloj, en su placa y en el contador, y el texto además remite al reloj.
- **Solución:** un único contador en el lugar donde llegará el regalo.
- **Cambio visual:** cifras grandes sobre la alfombra; el reloj de pared queda sin cifras o se elimina. El texto se actualiza en consecuencia.
- **Por qué:** la espera forma parte de la escena. El contador debe seguir anunciándose a lectores de pantalla.

### 7. Cabecera alta en móvil

- **Problema:** ocupa 101 px en dos filas y el selector de idioma pesa más que el resto.
- **Solución:** los dos destinos pasan a una barra inferior; los ajustes, al menú.
- **Cambio visual:** arriba, marca y menú; abajo, "Colección" y "Regalo", este con el tiempo restante.
- **Por qué:** la navegación queda al alcance del pulgar y el estado del regalo se ve siempre.

### 8. Fallos en la revelación

La pantalla se mantiene. Se corrige:

- **Doble punto:** se lee "Super Mario Bros.." porque el texto `reveal.desc` añade un punto a una serie que ya termina en punto.
- **Scroll lateral en móvil:** el diálogo mide 358 px y su contenido 465 px, porque `.reveal-spot` sobresale.
- **Descripción:** quitar la caja con borde, que parece una alerta.
- **Botón:** cambiar "Aceptar" por "Ver en mi colección", que describe lo que hace.

### 9. Microinteracciones

| Ahora | Después | Por qué |
|---|---|---|
| La carta gira -10° y la figura sube al pasar el cursor | Solo sube la figura, de 2 a 4 px | Acción frecuente; dos movimientos sobran |
| `.tile-card:hover .tile-figure` sin `@media (hover: hover)` | Añadir la condición | En táctil el estado puede quedarse pegado |
| `.btn:active { transform: translateY(1px) }` | `transform: scale(0.97)` | Respuesta al pulsar más perceptible |
| Giro 3D de 640 ms para ver datos | Ficha que se abre en 200 a 300 ms | Consultar datos debe ser rápido |

## Ideas nuevas (pendientes de decidir)

No corrigen un problema y no están aprobadas.

- [ ] **Sello de obtención:** número, fecha y hora, visible al revelar y en la ficha.
- [ ] **Señales durante la espera:** pequeños cambios en la habitación que anticipen la entrega sin desvelar la figura.
- [ ] **Confeti propio:** formas de la habitación (lazo, caja) en lugar de rectángulos.
- [ ] **Póster de tu habitación:** exportar una imagen, además del JSON.
- [ ] **Hitos por saga:** una marca discreta al reunir varias figuras de la misma serie.
- [ ] **Diario:** vista cronológica de lo obtenido cada día.

## Cambio de nombre (hecho)

El nombre "Amiibo Room" se aplicó a los textos en inglés y español, el título y el manifiesto, el README, `PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`, los avisos de terceros, el nombre del paquete y el nombre del archivo que se exporta.

Las claves de `localStorage` se definen en `src/storageKeys.ts` con el prefijo `amiibo-room:7b8ce5f9:`. `index.html` repite la clave del tema como texto: hay que cambiar ambas a la vez. No hay migración de claves antiguas, porque el proyecto está en desarrollo y no hay datos que conservar.

Lo que falta está en la lista siguiente.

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

## Orden de trabajo propuesto

1. ~~Cambio de nombre.~~ Hecho.
2. Correcciones de la revelación (8) y del movimiento (9).
3. Habitación de frente y reparto entre páginas (1 y 2).
4. Progreso y registro (3 y 4).
5. Limpieza de adornos, contador y móvil (5, 6 y 7).
6. Actualizar `PRODUCT.md` y `DESIGN.md`.
