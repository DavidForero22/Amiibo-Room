# Resultados de la auditoría

⬅️ [Volver al plan](../plan-auditoria-calidad.md)

Estados: ✅ Cumple · ⚠️ Cumple en parte · ❌ No cumple · ➖ No aplica.

## Fase 1. Privacidad y legal

Revisada el 2026-12-24 sobre el commit `6aa2778`, leyendo el código y con la web compilada en una sesión limpia. Las soluciones S1 a S5 están aplicadas y comprobadas en local; la columna «Estado» es la de después y «Evidencia», lo que se encontró. No es asesoramiento jurídico.

| ID | Estado | Evidencia | Acción |
|---|---|---|---|
| PRIV-01 | ✅ | UE/ES por el autor; hay visitantes de cualquier país, sin cuentas ni ventas | — |
| PRIV-02 | ✅ | No hay texto de privacidad. Solo se explica el envío de la ubicación, antes de pedirla | Añadirlo en español e inglés (S1) |
| PRIV-03 | ✅ | La ubicación es opcional, se redondea a 0,1° y no se guarda. Pero Importar acepta imágenes de cualquier servidor, y la web las pide | Aceptar solo imágenes del origen conocido (S4) |
| PRIV-05 | ✅ | «Borrar» quita la colección; quedan logros, espera, preferencias y fotos en IndexedDB. La confirmación no lo dice | Añadir «Borrar todo» (S2) |
| PRIV-06 | ✅ | Sin cookies. El almacenamiento es funcional, pero no está explicado al usuario | Incluir la lista en el texto (S1) |
| PRIV-07 | ✅ | Nada de analítica, publicidad ni seguimiento: no se ve necesidad de banner | — |
| PRIV-08 | ✅ | Cuatro terceros, en [terceros.md](terceros.md). GitHub sirve las imágenes y no se menciona en ningún sitio | Corregir avisos y texto (S1, S5) |
| PRIV-09 | ✅ | Las fuentes salen del propio dominio; ninguna petición a Google | — |
| PRIV-13 | ✅ | No se pide la edad ni ningún dato que la implique | — |
| PRIV-17 / 18 | ✅ | Nota interna en [terceros.md](terceros.md) | — |
| COM-01 | ✅ | El cartel da un alias, GitHub y LinkedIn, pero no dice quién responde ni cómo contactar por privacidad | Incluirlo en el texto (S1) |
| COM-06 | ✅ | Avisos y ubicación solo se piden tras pulsar; la espera no presiona ni engaña | — |
| COM-08 | ✅ | 260 figuras confirmadas en la API. «Trece habitaciones» cuenta el exterior; la guía dice «trece lugares» | Unificar el texto (S5) |
| PI-01 | ✅ | Las 17 versiones de los avisos coinciden con las instaladas y hay aviso de no afiliación. Falta decir que las imágenes salen de GitHub | Corregir avisos (S5) |
| PI-04 | ✅ | Los sellos no muestran personas reales; las miniaturas de los cuartos no se han mirado una a una | — |

### Fuera del plan

| Hallazgo | Estado | Evidencia | Acción |
|---|---|---|---|
| Almacenamiento bloqueado | ✅ | Con `localStorage` y `sessionStorage` bloqueados, la web se queda en negro, sin mensaje | Que funcione sin guardar y avise (S3) |

### Soluciones aplicadas

- **S1.** Ventana de privacidad en español e inglés, enlazada desde Opciones, el cartel y el README.
- **S2.** «Borrar todo» en Opciones, con confirmación, y aclarar qué conserva «Borrar».
- **S3.** Acceso seguro al almacenamiento, con aviso de que no se guardará nada.
- **S4.** Al importar, las imágenes que no son del proyecto AmiiboAPI se cambian por las suyas.
- **S5.** Corregir los avisos de terceros y «trece habitaciones».

## Fase 2. Accesibilidad

Revisada el 2026-12-24 sobre el commit `84ccd0c`, con la web compilada: axe-core (WCAG 2.2 A y AA) en 15 estados, pulsaciones reales de teclado, contraste calculado, 320 px, zoom al 400 %, espaciado de texto y contraste alto. La tabla recoge lo que se encontró; las nueve soluciones ya están aplicadas.

Sin comprobar: NVDA, VoiceOver, WAVE y un móvil real. Los anuncios se han visto en el HTML, no se han escuchado.

| ID | Estado | Evidencia | Acción |
|---|---|---|---|
| ACC-01 | ✅ | Proyecto personal sin ventas: probablemente sin obligación legal. AA es un compromiso propio | — |
| ACC-02 | ❌ | No hay declaración de accesibilidad | Escribirla (S9) |
| ACC-03 | ➖ | La web no ofrece documentos para leer; la exportación es una copia de datos | — |
| 1.1.1, 1.3.x, 4.1.2 | ✅ | axe no encuentra fallos: nombres, encabezados, listas y ventanas correctos | — |
| 1.3.4 Orientación | ✅ | Funciona en vertical y en horizontal | — |
| 1.4.2 Audio | ✅ | El botón Sonido silencia todo, pero no se recuerda al volver | Recordarlo (S8) |
| 1.4.3 Contraste | ⚠️ | Texto general 9:1 o más. Fallan el número de los sellos sin conseguir (3,02:1 a unos 18 px) y los «?» del cuaderno (3,39:1) | Oscurecerlos (S3) |
| 1.4.11 Contraste no textual | ⚠️ | Foco 13:1 sobre los paneles. El foco verde de Logros queda en 2,93:1 sobre los sellos sin conseguir | Oscurecerlo (S3) |
| 1.4.4 / 1.4.12 Tamaño y espaciado | ✅ | Con el espaciado ampliado no se corta nada en el cuarto ni en Opciones | — |
| 1.4.10 Reflujo | ❌ | A 320 px de ancho va bien. A 320 × 256 (zoom al 400 %), Logros y Opciones quedan tapados por el cajón y la cuenta atrás pisa la ayuda | Recolocar en pantallas bajas (S5) |
| 2.1.1 / 2.1.2 Teclado | ✅ | Elegir, coger, mover, soltar, guardar, puertas, paquete, mapa y ventanas, sin trampas | — |
| 2.1.4 Atajos de una tecla | ❌ | O, S, N, L, P, M, C y los de Opciones no se pueden desactivar. «Mostrar las teclas» solo las oculta | Opción para apagarlos (S1) |
| 2.2.2 Movimiento | ⚠️ | «Reducir animaciones» quita casi todo, pero la lluvia y la nieve siguen cayendo | Detenerlas (S7) |
| 2.3.1 Destellos | ✅ | Por lectura del código: nada pasa de 3 por segundo | — |
| 2.4.2 / 3.1.1 Título e idioma | ✅ | Cambian al elegir idioma | — |
| 2.4.3 Orden del foco | ⚠️ | Orden lógico. El foco se pierde al salir del juego y al cancelar una pregunta de Opciones | Devolverlo (S4) |
| 2.4.7 / 2.4.11 Foco visible | ⚠️ | Visible en todo el recorrido, salvo tapado por el cajón al 400 % | S5 |
| 2.5.3 Etiqueta en el nombre | ❌ | El botón del mapa abierto y las habitaciones no incluyen el texto que se ve. En los botones de cerrar es solo la pista «Esc» | Corregir nombres (S2) |
| 2.5.7 Arrastre | ❌ | Con ratón o dedo, colocar una figura y recorrer el cuarto en el móvil exigen arrastrar. El teclado no cuenta como alternativa | Modo de mover tocando (S6) |
| 2.5.8 Tamaño del objetivo | ✅ | Ningún botón por debajo de 24 px | — |
| 3.3.1 Errores | ✅ | Importar un archivo inválido lo explica y lo anuncia | — |
| 4.1.3 Mensajes de estado | ✅ | Paquete, figura, logro y cuarto se anuncian sin mover el foco | — |
| Contraste alto de Windows | ✅ | Opciones se lee bien, con los controles marcados | — |

### Soluciones aplicadas

- **S1.** Opción «Atajos de una tecla» en Accesibilidad. Flechas, Intro y Esc siguen siempre activos.
- **S2.** Que el nombre de cada botón contenga su texto visible.
- **S3.** Más contraste en los sellos sin conseguir, su foco y los «?» del cuaderno.
- **S4.** Devolver el foco al salir del juego y al cancelar una pregunta.
- **S5.** En pantallas muy bajas, dejar accesibles todos los botones y separar los avisos.
- **S6.** Opción «Mover tocando»: un toque coge la figura y otro la coloca, con botones para recorrer el cuarto y mover el telescopio.
- **S7.** Lluvia y nieve quietas con «Reducir animaciones».
- **S8.** Recordar el silencio entre visitas.
- **S9.** [Declaración de accesibilidad](../accesibilidad.md) en español e inglés, con las limitaciones conocidas y cómo avisar.

De paso se corrigió que una figura soltada más acá del borde del suelo desapareciera debajo.

Después de los cambios, axe no encuentra fallos en el cuarto, el mapa, Opciones, Logros ni el telescopio. Queda un aviso a 320 × 256: la ayuda del cuarto se desplaza y no todos los navegadores dejan llegar a ella con el teclado. Con lluvia intensa, entre dos imágenes separadas 0,7 s cambian 3 píxeles con las animaciones reducidas y 1.843 sin reducir.

## Fase 3. Rendimiento

Revisada el 2026-12-24 sobre el commit `796b402`, con la web compilada y servida con Brotli. El móvil es simulado: pantalla de 412 × 823, procesador 4 veces más lento y conexión de 1,6 Mb/s. La tabla recoge lo que se encontró; las cinco soluciones ya están aplicadas.

Sin comprobar: un móvil real y PageSpeed Insights. La simulación no frena la tarjeta gráfica, así que las imágenes por segundo de un móvil siguen sin conocerse. La URL pública todavía sirve la versión anterior a la casa actual, y medirla no diría nada de esta.

| ID | Estado | Evidencia | Acción |
|---|---|---|---|
| REN-01 PageSpeed | ⚠️ | Pendiente de publicar. El servicio, además, respondió que su cuota diaria estaba agotada | Medir al publicar |
| REN-02 LCP | ✅ | 0,45 s en el móvil simulado y 0,16 s en escritorio. Es el texto previo, que la portada tapa: la espera real es la fila siguiente | — |
| Primera visita hasta jugar | ⚠️ | 11,9 s en el móvil simulado; el JavaScript tardó entre 6 y 10 s en llegar. En escritorio, 5,4 s, casi todo la animación de la furgoneta | Aligerar la descarga (S2, S3) |
| REN-02 INP | ✅ | La peor respuesta fue de 96 ms, abriendo paneles y tocando el cuarto | — |
| REN-02 CLS | ✅ | 0,009 en móvil y 0,028 en escritorio | — |
| Bloqueo al cargar | ⚠️ | Unos 500–600 ms en el móvil simulado, durante la portada. La tarea más larga dura 285–390 ms | Mejora con S2 |
| REN-03 Imágenes | ❌ | La hoja con los 100 sellos (1,29 MB) se descarga siempre al entrar: es el 52 % de los 2,48 MB. Abierta ocupa unos 33 MB de memoria. Las fotos de figuras usan `imgwebp` (unos 28 KB cada una) y se guardan | Un archivo por sello (S1) |
| REN-04 Caché y compresión | ⚠️ | `vercel.json` es correcto, pero aún no está publicado. Vercel comprime JS, CSS y `.wasm` | Repetir `curl -I` al publicar |
| REN-05 Fuentes | ✅ | Solo se descargan tres archivos latinos (102 KB), con `font-display: swap`. Sin JavaScript de terceros | — |
| REN-06 Peso del código | ❌ | Un archivo de 3,59 MB (1.011 KB comprimido). Más de la mitad es el motor físico, metido como texto. Las habitaciones sí van aparte (4–27 KB). Cualquier cambio obliga a descargarlo entero otra vez. No hay presupuesto | S2, S3, S4 y S5 |
| REN-07 Vídeos | ➖ | No hay archivos de vídeo | — |
| Fluidez en escritorio | ✅ | 60 imágenes por segundo en reposo y sin límite al mover cosas, con 55–159 órdenes de dibujo | — |
| Fluidez en móvil | ⚠️ | 30 por segundo en reposo, a propósito. El procesador gasta unos 4 ms por imagen. Falta probar la gráfica | Probar en un móvil real |
| Memoria | ✅ | Dos vueltas por los doce cuartos con 260 figuras: la memoria se estabiliza en 54–56 MB y las texturas y geometrías vuelven a su número | — |
| Pestaña oculta | ✅ | Por lectura del código: el dibujo depende de `requestAnimationFrame`, que el navegador detiene | — |

### Soluciones aplicadas

- **S1.** Un archivo por sello, y descargar solo los conseguidos cuando se vayan a ver.
- **S2.** Sacar el motor físico a su propio archivo `.wasm`: 163 KB menos comprimidos y 2 MB menos de texto que leer.
- **S3.** Cargar las sombras de contacto (N8AO, 74 KB) solo con la calidad alta. Los móviles no las usan.
- **S4.** Separar las librerías del código propio, para que una actualización no obligue a descargarlo todo.
- **S5.** Presupuesto de peso comprobado en cada compilación, que falla si se supera (`scripts/weightLimits.ts`).

| Primera visita | Antes | Después |
|---|---|---|
| Descarga total en móvil | 2.476 KB | 950 KB |
| Descarga total en escritorio | 2.476 KB | 1.024 KB |
| Código inicial, comprimido | 1.011 KB | 776 KB |
| Hasta poder jugar, en el móvil simulado | 11,9 s | 9,4–9,6 s |
| Bloqueo al cargar, en el móvil simulado | 477–608 ms | 400–435 ms |

El tiempo hasta jugar incluye la animación de la furgoneta. En escritorio no cambia (5,4 s), porque es ella la que lo marca. Las fotos de las figuras no cuentan aquí: quien empieza aún no tiene ninguna.

## Fase 4. SEO

Revisada el 2026-12-24 sobre el commit `bb18d86`, con la web compilada y la URL pública. La tabla recoge lo que se encontró; las siete soluciones ya están aplicadas.

Sin comprobar: Search Console y las pruebas de Google y de vistas previas, que piden una cuenta o la versión nueva publicada. La URL pública todavía sirve la versión anterior.

| ID | Estado | Evidencia | Acción |
|---|---|---|---|
| SEO-01 / 02 Indexación | ⚠️ | Una búsqueda del nombre y la dirección no la encuentra; no prueba que Google no la tenga. No hay verificación de Search Console en el código | Darla de alta tras publicar (S7) |
| SEO-03 / 04 Sitemap y robots | ✅ | Válidos y con el dominio correcto. El publicado aún incluye `/unlock`; el nuevo, no | Publicar |
| SEO-05 Título y descripción | ✅ | Están en el HTML sin ejecutar JavaScript, y son distintos en la 404 | — |
| SEO-06 Canonical | ✅ | Apunta a la portada; `http` redirige a `https` | — |
| SEO-07 Redirecciones y 404 | ⚠️ | Una dirección inexistente da un 404 real. `/house` y `/unlock` están configuradas, pero sin publicar. La página 404 descarga la aplicación entera (776 KB) | Página 404 ligera (S5) |
| SEO-08 Contenido indexable | ❌ | El robot de Google no tiene WebGL. Simulándolo, la descripción desaparece y queda «The room can't be shown here… ran out of memory», sin ningún enlace | Contar qué es la web en esa pantalla (S1) |
| SEO-09 Datos estructurados | ⚠️ | Hay `WebApplication`. Faltan `WebSite`, que Google usa para el nombre del sitio, y datos del juego | Completarlos (S4) |
| SEO-10 Idiomas | ❌ | Español e inglés comparten dirección y el HTML es solo inglés, así que en español no se puede encontrar. Google recomienda una dirección por idioma | `/es/` (S2) |
| SEO-11 Enlaces | ⚠️ | Los de la web funcionan. Siete del plan de auditoría dan 404: apuntan a la rama `main` de la guía, y es `master` | Corregirlos (S6) |
| SEO-12 Iconos y manifest | ✅ | Todos con el tamaño que declaran | — |
| SEO-13 Vista previa | ⚠️ | Etiquetas completas y 1200 × 630, pero en WebP, que no todos los servicios aceptan | Versión JPG (S3) |

### Soluciones aplicadas

- **S1.** Que la pantalla sin 3D explique qué es la web y enlace a la guía y al código.
- **S2.** Versión española en `/es/`, con su HTML, su sitemap y `hreflang`. La portada sigue detectando el idioma, y las figuras son las mismas.
- **S3.** Imagen de vista previa en JPG.
- **S4.** Añadir `WebSite` y datos de videojuego.
- **S5.** Página 404 propia, en los dos idiomas, sin descargar la casa.
- **S6.** Corregir los siete enlaces.
- **S7.** Pasos para darla de alta en Search Console después de publicar. Lo tiene que hacer quien tenga la cuenta.

Ahora, sin WebGL, los dos idiomas muestran la descripción y los enlaces. La página 404 descarga 2 KB de HTML y una fuente de 11 KB, en lugar de la aplicación.

### Después de publicar

1. Entrar en [Search Console](https://search.google.com/search-console) y añadir una propiedad de tipo **Prefijo de la URL** con `https://amiiboroom.vercel.app/`.
2. Verificarla con el **archivo HTML**: descargarlo, dejarlo en `public/` sin cambiarle el nombre y volver a publicar. No hay que borrarlo después.
3. En **Sitemaps**, enviar `sitemap.xml`.
4. En **Inspección de URLs**, probar `/` y `/es/` con **Probar URL publicada**. En la página renderizada debe leerse la descripción de la casa. Después, **Solicitar indexación** de cada una.
5. Pasar las dos direcciones por la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results). Puede que no ofrezca ninguno, porque la web no tiene valoraciones, pero no debe dar errores de sintaxis.
6. Comprobar que `/house` y `/unlock` llevan a la portada, y que una dirección inventada da un 404.
7. Compartir el enlace en un chat privado para ver la imagen. En LinkedIn se puede usar su [Post Inspector](https://www.linkedin.com/post-inspector/).

## Fase 5. Seguridad y operación

Revisada el 2026-12-24 sobre el commit `ec44f75`, con la web compilada. La tabla recoge lo que se encontró; las seis soluciones ya están aplicadas.

Sin comprobar: la doble verificación de GitHub y Vercel y los permisos de Vercel, que solo ve quien tiene las cuentas, y la nota de securityheaders.com, que pide publicar.

| ID | Estado | Evidencia | Acción |
|---|---|---|---|
| SEG-01 HTTPS y cabeceras | ⚠️ | HTTPS y `Strict-Transport-Security` correctos. Faltan las demás cabeceras. Una política de contenido estricta, probada en local, no bloqueó nada: cuarto, fotos, telescopio, tiempo, exportar, importar y página 404 | Añadirlas (G1) |
| SEG-02 Secretos | ✅ | Una búsqueda por patrones no encontró claves en la historia de git ni en `dist/`. En GitHub están desactivadas la búsqueda de secretos y la protección de `main` | Activarlas (G6) |
| SEG-03 Dependencias | ❌ | 0 avisos en lo que llega a quien visita la web. 18 en las herramientas de desarrollo (2 críticos, 11 altos), uno de los críticos en Vite. Dependabot desactivado y sin comprobaciones automáticas | Actualizar y automatizar (G5) |
| SEG-04 Copia de seguridad | ⚠️ | Exportar, borrar e importar devuelve los mismos datos de 25 figuras, y se aceptan colecciones antiguas sin `imgwebp`. La copia no incluye logros, colocación, lugares descubiertos ni marcas. Se aceptan figuras repetidas | Copia completa (G4) |
| SEG-04 Datos dañados | ❌ | Si la colección guardada no se puede leer, la pantalla se queda en negro, también al recargar. Los otros seis datos probados dañados no impiden entrar | Que no bloquee la casa (G2) |
| SEG-05 Caídas | ⚠️ | Sin red, o con error 500 de AmiiboAPI, hay un mensaje claro y la espera no empieza. Si AmiiboAPI no contesta, el paquete no reacciona ni avisa, porque la petición no tiene límite de tiempo. Sin fotos se puede abrir el paquete | Límite y aviso (G3) |
| SEG-05 Errores y avisos | ❌ | Un fallo de la aplicación al dibujarse no tiene pantalla de error. Nadie avisa si la web cae | G2 y G6 |

### Soluciones aplicadas

- **G1.** Añadir en `vercel.json` la política de contenido, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y el bloqueo de marcos. La compilación falla si cambia un script en línea y su huella no se actualiza.
- **G2.** Entrar aunque la colección esté dañada, guardando aparte lo que no se pudo leer, y mostrar una pantalla de error con salida en lugar del negro.
- **G3.** Límite de 10 segundos para AmiiboAPI, y que el botón diga que está buscando el paquete.
- **G4.** Que la copia incluya también logros, colocación, descubrimientos y marcas. Las copias antiguas siguen valiendo y las figuras repetidas se quitan.
- **G5.** Actualizar las herramientas con avisos, activar las propuestas mensuales de Dependabot y comprobar lint y compilación en cada pull request. Incluye corregir los 2 errores de lint que ya había.
- **G6.** Escribir los pasos que piden cuenta: doble verificación, búsqueda de secretos, protección de `main`, permisos de Vercel y un monitor gratuito de caídas.

Con las cabeceras puestas en local se recorrieron las trece estancias y se usaron los objetos del dormitorio, el baño y los recreativos: nada bloqueado. `npm audit` da 0 avisos.

### Pasos con tu cuenta

1. **GitHub, tu cuenta:** en Settings → Password and authentication, activar la doble verificación. En Settings → Emails, marcar **Keep my email addresses private** y **Block command line pushes that expose my email**. Después, usar en este equipo la dirección `noreply` que muestra esa página: `git config --global user.email "..."`. Los commits anteriores conservan el correo.
2. **GitHub, el repositorio:** en Settings → Advanced Security, activar Dependabot alerts, Dependabot security updates, Secret Protection y Push protection.
3. **GitHub, la rama `main`:** en Settings → Rules → Rulesets, crear una regla para `main` que exija pull request y la comprobación `check`, y que impida borrarla y forzar cambios. La comprobación aparece en la lista después de la primera pull request.
4. **Vercel:** activar la doble verificación en la cuenta y revisar en el equipo que no haya miembros ni integraciones de más.
5. **Aviso de caídas:** dar de alta `https://amiiboroom.vercel.app/` en un monitor gratuito, por ejemplo [UptimeRobot](https://uptimerobot.com/), con aviso por correo.
6. **Tras publicar:** pasar la web por [securityheaders.com](https://securityheaders.com/) y [HTTP Observatory](https://developer.mozilla.org/en-US/observatory), y abrir la casa con la consola del navegador a la vista: no debe salir ningún aviso de «Content Security Policy».

## Fase 6. Diseño, UX y flujos

Revisada el 2026-12-25 sobre el commit `b1d524b`, con la web compilada, en escritorio (1280 × 720) y a tamaño de móvil (390 × 760). La tabla recoge lo que se encontró; las siete soluciones ya están aplicadas.

Sin comprobar: un teléfono real y personas que no conozcan la web. Los permisos se probaron simulando las respuestas del navegador.

| ID | Estado | Evidencia | Acción |
|---|---|---|---|
| UX-01 Acción principal | ⚠️ | «Ir a por el paquete» y «Abrir el paquete» son evidentes. Con la colección completa y sin la lista de figuras en caché, ofrece un paquete que no existe. Mientras llega el camión, dice «Todas las figuras tienen un hogar», aunque falten | Corregir los dos (H2) |
| UX-01 Barra de herramientas | ⚠️ | En escritorio cada icono lleva su nombre. En el móvil no lo lleva, y «Sacudir» y «Ordenar» no se adivinan | Nombres en el móvil (H5) |
| UX-02 Estilos | ⚠️ | La paleta principal son propiedades de CSS, pero hay 82 colores sueltos, muchos de dibujos. Hay más de 20 tamaños de letra fijos y muchos radios casi iguales | Consolidar (H7) |
| UX-03 Cargas | ⚠️ | La puerta entre cuartos muestra una carga con bombillas. Con red lenta, el telescopio hace desaparecer los controles y no dice que está cargando | Avisar (H6) |
| UX-04 Revelación | ⚠️ | Se ve la figura, su nombre y su saga, y después la cuenta atrás. Pero la persona se queda en la calle, la figura está en otro cuarto y no hay botón para ir a verla | Botón para ir (H1) |
| POST-01 Importar y borrar | ⚠️ | Los archivos válidos, vacíos, antiguos y dañados responden bien (fase 5). Cancelar conserva la colección y devuelve el foco. Al terminar de importar o borrar, la página recarga sin confirmar nada | Confirmar (H4) |
| POST-01 Avisos | ❌ | Aceptar o rechazar hace desaparecer la campana sin decir nada. No explica que solo avisa con la web abierta. Si el navegador no admite este tipo de aviso, como Chrome en Android, se ofrece igual y da un error al llegar el paquete | Rehacer el aviso (H3) |
| POST-01 Ubicación | ✅ | Permitida, rechazada, sin señal, sin servicio y no disponible: cada caso tiene su mensaje | — |
| Pantallas pequeñas | ⚠️ | El aviso de un logro tapa parte del mapa y del cajón abiertos. Opciones enseña un ajuste de teclas que dice no estar disponible | H5 |

### Soluciones aplicadas

- **H1.** Tras abrir un paquete, un botón «Ir a ver a …» que lleve al cuarto de la figura nueva.
- **H2.** No ofrecer paquete con la colección completa y no dar por completa una que no lo está.
- **H3.** Campana con texto, que diga que avisa con la web abierta, confirme si se activa, explique qué hacer si se rechaza y no salga donde no funciona. Decir siempre «paquete», nunca «regalo».
- **H4.** Confirmar cuántas figuras se han importado o que la casa se ha vaciado, y qué viene después.
- **H5.** En el móvil: nombres bajo los iconos, logros que esperan a cerrar el mapa o el cajón, y sin el ajuste de teclas no disponible.
- **H6.** «Preparando el telescopio…» si tarda más de un segundo.
- **H7.** Escalas comunes de letra y radios, y los colores repetidos de la interfaz en propiedades de CSS. Los de dibujos se quedan donde están.

Los 21 tamaños de letra fijos son ahora 8 y los radios sueltos, 6. Están en `src/styles/main.css`. axe no encuentra fallos en la calle, el dormitorio ni Opciones, en cuatro tamaños de pantalla, salvo uno pasajero: a 320 × 568, el aviso de un logro tapa unos segundos parte del botón de Opciones, y se puede cerrar.

Los nombres de los iconos no salen en pantallas de menos de 600 píxeles de alto, porque no caben.
