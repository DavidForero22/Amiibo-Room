# Plan de auditoría de calidad web

⬅️ [Volver al README](../README.es.md)

🌐 [English](quality-audit-plan.md) | Español

Plan para auditar Amiibo Room con la guía [Web-Quality-Guide](https://github.com/DavidForero22/Web-Quality-Guide) (verificada el 2026-10-10). Primero clasifica qué medidas aplican al proyecto y por qué; después ordena la auditoría en fases con lo que hay que comprobar, cómo y qué cuenta como cumplido.

> Este es el plan tal como se escribió. Los siete riesgos del apartado 5 ya están resueltos en el código; lo que queda pendiente de accesibilidad está en la [declaración](accesibilidad.md).

## 1. Perfil del proyecto

Es lo que decide qué medidas aplican (paso 1 y 2 de la guía, [PRIV-01](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/02-privacidad-cookies-y-comunicaciones.md#11-priv-01-determinar-qué-jurisdicciones-te-aplican)).

| Rasgo | Valor | Consecuencia |
|---|---|---|
| Sector | `INF` (proyecto personal / portfolio, juego gratuito) | Sin `TIE`, `SUS`, `UGC`: casi todo [03-consumo](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/03-consumo-y-comercio.md) queda fuera |
| ¿Dirigido a menores (`MEN`)? | No de forma expresa, pero el tema (Nintendo, coleccionar) atrae a menores | Revisar [PRIV-13](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/02-privacidad-cookies-y-comunicaciones.md#41-priv-13-no-pedir-la-edad-a-los-usuarios) y no añadir nada que pida datos |
| Regiones | Autor en España → `UE/ES`; visitantes de cualquier país (inglés y español) | Base UE/ES; EE. UU., UK y LATAM solo como contraste |
| Actividad económica | Ninguna (sin anuncios, pagos ni cuentas) | [COM-01](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/03-consumo-y-comercio.md#11-com-01-datos-del-negocio-en-la-web) solo «según condiciones» (ver §3) |
| Datos personales | Sin backend ni cuentas. `localStorage` / `sessionStorage` en el navegador. Geolocalización opcional (redondeada a 0,1°) enviada a Open-Meteo. Peticiones a `amiiboapi.org` (IP del visitante) | Aplican privacidad e información mínima aunque no haya base de datos |
| Terceros | AmiiboAPI (datos e imágenes), Open-Meteo (tiempo), Vercel (hosting). Fuentes servidas con Fontsource desde el propio dominio | [PRIV-08](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/02-privacidad-cookies-y-comunicaciones.md#33-priv-08-auditar-sdks-y-servicios-de-terceros) aplica; [PRIV-09](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/02-privacidad-cookies-y-comunicaciones.md#34-priv-09-cargar-las-fuentes-de-google-desde-tu-propio-servidor) probablemente ya cumplido |
| Tipo de interfaz | SPA de una página (`/`) con escena 3D en `<canvas>` (Three.js + Rapier), diálogos HTML, sonido, animaciones, atajos de una tecla | El grueso del trabajo está en **accesibilidad** y **rendimiento** |
| Despliegue | Vercel, prerender en build (`scripts/prerender.ts`), `vercel.json` con caché y redirecciones | SEO técnico y seguridad se auditan en `vercel.json` y en el HTML generado |
| Compromiso propio | [PRODUCT.md](../PRODUCT.md) fija WCAG 2.2 AA y respeto a `prefers-reduced-motion` | La accesibilidad es objetivo, no solo obligación |

## 2. Qué medidas aplican

Leyenda: **Sí** se audita · **Parcial** se audita con alcance reducido · **No** se descarta (con el motivo en §3).

| Bloque | Sí | Parcial | No |
|---|---|---|---|
| Accesibilidad | ACC-02 (como buena práctica), la mayoría de WCAG A/AA (§4.1) | ACC-01, ACC-03 | WCAG 1.2.2–1.2.5 salvo que haya vídeo con voz; 1.3.5, 3.3.3, 3.3.4, 3.3.7, 3.3.8 (no hay formularios de datos ni login) |
| Privacidad | PRIV-01, 02, 03, 05, 06, 08, 13 | PRIV-07, PRIV-09 (verificar), PRIV-17, PRIV-18 | PRIV-04, 10, 11, 12, 14, 15, 16 |
| Consumo | COM-06, COM-08 | COM-01 | COM-02, 03, 04, 05, 07, 09, 10 |
| Propiedad intelectual | PI-01 | PI-04 | PI-02, PI-03 |
| SEO | SEO-01, 03, 04, 05, 06, 07, 08, 09, 12, 13 | SEO-02, SEO-10, SEO-11 | — |
| Rendimiento | REN-01 a REN-07 | — | REN-08, REN-09 (sin base de datos) |
| Diseño y UX | UX-01, UX-02, UX-03 | UX-04 (adaptada a «paquete abierto») | — |
| Seguridad y operación | SEG-01, SEG-02, SEG-03, SEG-05 | SEG-04 (solo repositorio y datos del usuario) | — |
| Post-lanzamiento | POST-02, POST-03 | POST-01 (adaptado: importar JSON, borrar colección) | — |

**Resultado:** unas 75 medidas/criterios auditables de 107. Las de prioridad Alta marcadas ● en `INF` y `UE/ES` van primero.

## 3. Medidas descartadas o reducidas, y por qué

Documentar el descarte también es parte de la auditoría: si cambia el proyecto (anuncios, cuentas, donaciones), se reabren.

- **COM-02 a COM-05, COM-07, COM-09, COM-10**: no se vende nada, no hay suscripciones, precios ni reseñas.
- **COM-01 (Parcial)**: la LSSI se aplica si hay actividad económica. Un portfolio sin ingresos probablemente no la tiene, pero sí conviene un aviso legal mínimo con el responsable y un contacto (ya está en parte en el cartel de créditos). Revisarlo si se añaden donaciones o publicidad.
- **PRIV-04, 14, 15, 16**: no hay formularios de consentimiento, cuentas, edad ni correo comercial.
- **PRIV-10, 11, 12**: no hay grabación de sesiones, Clarity ni Meta Pixel. Si se añade analítica, se reabren PRIV-07 y PRIV-08.
- **PRIV-07 (Parcial)**: el `localStorage` que guarda la colección, los logros y las preferencias es almacenamiento necesario para un servicio pedido por el usuario (exento según art. 22.2 LSSI). Se audita solo para **confirmar que no hay nada no exento** y que, por tanto, no hace falta banner.
- **PRIV-17, 18 (Parcial)**: sin base de datos, el registro de tratamientos se reduce a una nota interna (qué se envía a Open-Meteo y AmiiboAPI). Brechas: solo el riesgo de un script comprometido en el bundle.
- **PI-02, PI-03**: no hay contenido de usuarios publicado. La escritura en el vaho del espejo es local y no se comparte.
- **PI-04 (Parcial)**: no hay fotos de personas reales; comprobar que las texturas y «fotos» de habitaciones no incluyen a nadie identificable.
- **REN-08, REN-09**: no hay base de datos.
- **WCAG 1.3.5, 3.3.3, 3.3.4, 3.3.7, 3.3.8**: no hay campos de datos personales, pagos ni autenticación. 3.3.4 se mira igualmente para **Borrar colección** e **Importar** (ya piden confirmación).
- **WCAG 1.2.x**: solo aplican si las cuatro películas de la televisión o alguna escena tienen voz o información que solo se transmite por audio/vídeo. Inventariar antes de descartar.

## 4. Fases de la auditoría

Cada fase produce una hoja de resultados (§6). Orden pensado para que lo más arriesgado y lo más barato de comprobar vaya primero.

### Fase 0. Preparación (½ día)

- [ ] Rama `audit/calidad-web` y carpeta `docs/auditoria/` para evidencias (capturas, informes de Lighthouse, salidas de axe).
- [ ] Build de producción local (`npm run build && npm run preview`) y URL pública `https://amiiboroom.vercel.app/` como dos entornos de prueba.
- [ ] Inventario de pantallas y estados a recorrer: intro de la furgoneta, plano, cada habitación, paquete (cerrado, abriéndose, revelado, en espera, catálogo no disponible, colección completa), opciones, cajón, mapa, logros, telescopio, minijuego, 404.
- [ ] Inventario de recursos externos: abrir DevTools → Network en una sesión limpia y anotar cada dominio y cuándo se contacta.
- [ ] Herramientas: Lighthouse/PageSpeed Insights, axe DevTools, WAVE, NVDA (Windows) y VoiceOver (iOS), Colour Contrast Analyser, securityheaders.com, Mozilla Observatory, `npm audit`, comprobador de enlaces (lychee o similar).

### Fase 1. Privacidad y legal (Alta · 1 día)

| Medida | Qué comprobar | Cumplido si |
|---|---|---|
| PRIV-01 | Jurisdicciones: UE/ES por el autor; nota sobre visitantes de fuera | Queda escrito en este documento |
| PRIV-03 | Qué se guarda en `localStorage`/`sessionStorage` (claves `amiibo-room:*`) y qué sale a terceros; que la geolocalización se redondea antes de enviarla (`roundCoordinates`) y solo se pide tras una acción del usuario | No se guarda ni envía nada que no haga falta para la función |
| PRIV-02 | Hay un texto de privacidad accesible desde Opciones o el cartel: responsable, qué se guarda en el navegador, a quién se envía la ubicación (Open-Meteo) y la IP (AmiiboAPI, Vercel), sin cuentas ni seguimiento | Existe, en inglés y español, enlazado desde la interfaz y el README |
| PRIV-05 | Cómo borra el usuario sus datos | Opciones → Borrar explica que logros y espera no se borran; documentar cómo borrar todo (datos del sitio) o añadir «Borrar todo» |
| PRIV-06 / PRIV-07 | Lista de todo el almacenamiento usado y su finalidad; ausencia de cookies de terceros | Todo es necesario o de preferencia pedida → sin banner; la lista va en el texto de privacidad |
| PRIV-08 | Cada tercero: qué datos recibe, cuándo, si es imprescindible, su política | Tabla en `docs/auditoria/terceros.md`; ningún tercero carga antes de que haga falta |
| PRIV-09 | Que ninguna fuente se pide a `fonts.googleapis.com` / `fonts.gstatic.com` | Network limpio de Google Fonts |
| PRIV-13 | No se pide la edad ni datos que la impliquen | Confirmado |
| PRIV-17 / 18 | Nota interna de tratamientos y qué hacer si una dependencia sale comprometida | Párrafo en `docs/auditoria/` |
| COM-01 | Aviso legal mínimo (responsable, contacto) | Presente en créditos o en el texto legal |
| COM-06 | Patrones oscuros: la espera de 2 h, las notificaciones y los logros no presionan ni engañan; pedir permiso de notificaciones solo tras una acción y con opción clara de rechazar | Sin urgencias falsas ni permisos pedidos al cargar |
| COM-08 | Ninguna afirmación no verificable («260 figuras», «la colección completa»…) | Datos coinciden con la API o se matizan |
| PI-01 | Licencias de fuentes (OFL), iconos (react-icons y sus licencias de origen), Three.js, Rapier, N8AO, modelos/texturas/sonidos; aviso de no afiliación con Nintendo y uso de imágenes de figuras de la API | `public/THIRD_PARTY_NOTICES.txt` completo y al día con `package.json` y los recursos propios |

### Fase 2. Accesibilidad (Alta · 3–4 días)

La escena 3D no puede ser accesible por sí sola: el criterio es que **todo lo que se puede hacer en el canvas tenga un equivalente operable con teclado y anunciado por lector de pantalla**. Recorrer cada estado del inventario con teclado solo, con NVDA y con VoiceOver móvil.

**Marco**

- [ ] **ACC-01**: anotar que, como proyecto personal sin actividad económica, probablemente no hay obligación legal (contrastarlo con lo que dice ACC-01 sobre el ámbito de la normativa de accesibilidad); se trabaja por compromiso propio (PRODUCT.md).
- [ ] **ACC-02**: declaración de accesibilidad breve en `docs/` o en Opciones: nivel objetivo, limitaciones conocidas de la escena 3D, canal para avisar (issues de GitHub).
- [ ] **ACC-03**: el JSON de exportación no es un documento para leer; la hoja de sellos (`npm run stamps`) y cualquier PDF/imagen descargable, sí. Revisar si existe y si tiene alternativa.

**Criterios prioritarios para este proyecto**

| Criterio | Foco en Amiibo Room |
|---|---|
| 1.1.1 Contenido no textual | `alt` de `FigureImage` con el nombre de la figura; nombre accesible del canvas; iconos de react-icons con `aria-label` o `aria-hidden` |
| 1.3.1 / 1.3.2 Información, relaciones y orden | Diálogos con encabezados, listas reales en logros y cajón; orden del DOM igual al visual |
| 1.3.3 Características sensoriales | Instrucciones que no dependan de «la caja roja de la izquierda» o de un sonido |
| 1.3.4 Orientación | Funciona en vertical y horizontal en móvil |
| 1.4.1 Uso del color | Estados (figura cogida, habitación bloqueada, logro conseguido) no solo por color |
| 1.4.2 Control del audio | Sonidos de más de 3 s se pueden parar o silenciar de forma independiente |
| 1.4.3 / 1.4.11 Contraste | Texto sobre el fondo oscuro `#0d0a0c` y sobre la escena; bordes de botones y foco ≥ 3:1. Revisar en especial los textos sobre 3D en movimiento |
| 1.4.4 / 1.4.10 / 1.4.12 Tamaño, reflujo, espaciado | Zoom al 200 % y ancho de 320 px sin perder funciones; strings un 30 % más largos (PRODUCT.md) |
| 1.4.13 Contenido al pasar el puntero o al recibir foco | Pistas de teclas y tooltips descartables con `Esc` y persistentes al pasar por encima |
| 2.1.1 / 2.1.2 Teclado, sin trampas | Las figuras, el paquete, las puertas, el minijuego, el telescopio y el espejo; foco atrapado solo dentro del diálogo abierto y liberado al cerrar |
| **2.1.4 Atajos de una tecla** | `T`, `G`, `C`, `M`, `P` y los atajos de cada opción (último commit). Deben poder **desactivarse o reasignarse**, o funcionar solo con el foco en el componente. **Riesgo alto de incumplimiento** |
| 2.2.1 / 2.2.2 Tiempo y movimiento | La cuenta atrás de 2 h no es un límite para completar una tarea (está bien); animaciones de más de 5 s (tren, tiempo, intro) se pueden pausar o desactivar con «reducir animaciones» |
| 2.3.1 Destellos | Rayos de tormenta, flash del cuarto oscuro, logros: menos de 3 destellos por segundo |
| 2.4.1 Evitar bloques | En una SPA con un `<main>` basta con landmarks bien definidos; comprobar que el usuario de teclado llega a la acción principal sin recorrer toda la casa |
| 2.4.2 Título | `<title>` descriptivo, también al cambiar de idioma (`useHead`) |
| 2.4.3 / 2.4.7 / 2.4.11 Foco | Orden lógico, foco siempre visible, nunca tapado por la tira de logros, el mapa o el aviso fijo |
| 2.5.1 / 2.5.7 Gestos y arrastre | Arrastrar figuras y girar la cámara tienen alternativa de un solo toque o botones |
| 2.5.2 Cancelación del puntero | Las acciones se disparan al soltar, no al pulsar |
| 2.5.3 Etiqueta en el nombre | El nombre accesible empieza por el texto visible (incluida la tecla que ahora muestran los botones) |
| 2.5.4 Activación por movimiento | Si algo usa el giroscopio u orientación, tiene alternativa y se puede desactivar |
| 2.5.8 Tamaño del objetivo | Botones táctiles ≥ 24 × 24 px |
| 3.1.1 / 3.1.2 Idioma | `lang` del `<html>` cambia con i18next (`en`/`es`); nombres de figuras en japonés u otros idiomas, si los hay, marcados |
| 3.2.1 / 3.2.2 Foco y entradas | Cambiar idioma o calidad gráfica no mueve de contexto sin avisar |
| 3.2.3 / 3.2.4 / 3.2.6 Coherencia | Mismos controles con el mismo nombre en todas las habitaciones; la ayuda (Opciones, guía) siempre en el mismo sitio |
| 3.3.1 / 3.3.2 Errores y etiquetas | Importar un JSON inválido muestra un error claro; el espejo y los selectores tienen etiqueta |
| 4.1.2 Nombre, función, valor | Diálogos con `role="dialog"`, `aria-modal`, nombre; toggles con `aria-pressed`; minimapa y cajón operables |
| 4.1.3 Mensajes de estado | Llegada del paquete, figura revelada, logro conseguido, «catálogo no disponible» anunciados con `aria-live` sin mover el foco |

**Pruebas**

- [ ] axe y WAVE en cada estado (0 errores críticos; revisar a mano los «needs review»).
- [ ] Recorrido completo solo con teclado: abrir paquete → colocar figura → cambiar de habitación → opciones → exportar/importar → borrar.
- [ ] Mismo recorrido con NVDA + Firefox/Chrome y VoiceOver + Safari iOS.
- [ ] Sistema con «reducir movimiento» y con la opción propia de reducir animaciones: ninguna animación grande se reproduce.
- [ ] Zoom 200 % y 400 % (reflujo), modo de alto contraste de Windows (`forced-colors`).

### Fase 3. Rendimiento (Alta · 2 días)

| Medida | Qué comprobar | Objetivo |
|---|---|---|
| REN-01 | PageSpeed Insights móvil y escritorio de la URL pública | Guardar informe; anotar las 5 oportunidades principales |
| REN-02 | Core Web Vitals: LCP, INP, CLS. En un juego 3D el INP es el más delicado (clic → respuesta con física activa) | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 en móvil medio |
| REN-03 | Imágenes de `public/`, texturas y miniaturas de figuras (`imgwebp` antes que `image`); dimensiones declaradas | Formatos modernos, sin texturas sobredimensionadas |
| REN-04 | `vercel.json`: `assets/` inmutables (ya está); HTML sin caché larga; compresión Brotli/gzip de `.wasm` de Rapier y de los chunks | Cabeceras correctas en `curl -I` |
| REN-05 | Fuentes: cuatro familias de Fontsource; subsets usados, `font-display`, precarga solo de la crítica. Sin JS de terceros | Solo se descargan los pesos y subsets necesarios |
| REN-06 | Presupuesto: tamaño del JS inicial (`dist/` pesa 5,8 MB), del chunk de Three/Rapier, y de cada habitación; ¿se cargan las habitaciones bajo demanda? | Presupuesto escrito y comprobado en cada build (script o `rollup-plugin-visualizer`) |
| REN-07 | Las películas de la televisión y cualquier vídeo: carga diferida, sin autoplay con sonido | No se descargan hasta que se usan |
| — | Rendimiento de la escena: FPS en un móvil medio, calidad gráfica automática (`useQuality`), N8AO desactivado en gama baja, pausa del bucle con la pestaña oculta | ≥ 30 FPS estables en gama media; 0 trabajo con `document.hidden` |

### Fase 4. SEO (Media-Alta · 1 día)

| Medida | Qué comprobar |
|---|---|
| SEO-01 / 02 | Propiedad en Search Console; URL inspeccionada e indexada |
| SEO-03 / 04 | `sitemap.xml` y `robots.txt` existen y apuntan al dominio de producción (ya presentes); validar sintaxis |
| SEO-05 | El HTML **prerenderizado** (no solo el de runtime) trae `<title>` y `meta description` únicos y descriptivos; revisar `dist/index.html` |
| SEO-06 | `<link rel="canonical">` a `https://amiiboroom.vercel.app/`; si hay dominio propio en el futuro, redirección del `vercel.app` |
| SEO-07 | `/house` y `/unlock` devuelven 301 (configurado); una ruta inexistente devuelve **código 404 real** y la página `NotFound`, no 200 con la casa |
| SEO-08 | Prueba de compatibilidad móvil; viewport correcto; contenido indexable aunque la escena sea canvas |
| SEO-09 | Datos estructurados `WebSite` / `VideoGame` / `WebApplication` en JSON-LD, validados con la prueba de resultados enriquecidos |
| SEO-10 | Inglés y español comparten URL y cambian por detección. Decidir: o se deja así (sin hreflang, aceptando que Google indexe un idioma) o se crean `/es/` y `/en/` con hreflang. Documentar la decisión |
| SEO-11 | Solo hay una página: comprobar enlaces a la guía, GitHub y créditos |
| SEO-12 | Favicons e iconos del manifest (ya presentes): comprobar tamaños y `manifest.webmanifest` |
| SEO-13 | Open Graph y Twitter Card con `home_social_thumb.webp` 1200 × 630; probar con el depurador de vista previa de enlaces. Valorar una versión JPG/PNG porque algunos servicios no aceptan WebP |

### Fase 5. Seguridad y operación (Alta · 1 día)

| Medida | Qué comprobar | Cumplido si |
|---|---|---|
| SEG-01 | HTTPS (Vercel) y cabeceras: `Content-Security-Policy` (permitir `self`, `amiiboapi.org`, `api.open-meteo.com`, `wasm-unsafe-eval` para Rapier y el script en línea de `index.html` con hash), `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (`geolocation=(self)`, resto denegado), `frame-ancestors` | Nota A o superior en securityheaders.com / Observatory, sin romper la escena |
| SEG-02 | Sin secretos en el repo ni en el bundle; 2FA en GitHub y Vercel; permisos del equipo de Vercel | `git log` y `dist/` limpios; 2FA activo |
| SEG-03 | `npm audit`, dependencias al día, Dependabot o Renovate activado | 0 vulnerabilidades altas sin justificar; actualizaciones automáticas configuradas |
| SEG-04 | El código está en GitHub (copia); los datos del usuario solo están en su navegador: comprobar que Exportar/Importar funciona como copia de seguridad real y que el formato es compatible hacia atrás (colecciones sin `imgwebp`) | Exportar → borrar → importar devuelve la misma colección |
| SEG-05 | Monitor de disponibilidad gratuito sobre la URL; captura de errores de JS (aunque sea `window.onerror` hacia la consola o un servicio sin datos personales); qué pasa si AmiiboAPI u Open-Meteo caen | Estados de error honestos (PRODUCT.md §5) y alerta si el sitio cae |

### Fase 6. Diseño, UX y flujos (Media · 1 día)

- [ ] **UX-01**: en cada estado hay una acción principal evidente (abrir paquete, colocar figura); revisar si la barra de herramientas con atajos aumenta la carga.
- [ ] **UX-02**: colores, tipografías y espacios salen de custom properties de CSS en `src/styles/`; buscar valores sueltos (`#hex`, `px` repetidos) y consolidarlos.
- [ ] **UX-03**: carga del catálogo, de las texturas y del telescopio (`TelescopeLoader`) con estado visible y sin saltos de diseño.
- [ ] **UX-04** (adaptado): la revelación de la figura confirma claramente qué ha pasado y qué viene después (la espera).
- [ ] **POST-01** (adaptado): probar Importar con JSON válido, inválido, vacío y de versión antigua; Borrar con confirmación y cancelación; permiso de notificaciones aceptado y rechazado; geolocalización aceptada, rechazada y no disponible.

### Fase 7. Cierre y mantenimiento (½ día)

- [ ] **POST-03**: comprobador de enlaces sobre README, `docs/`, créditos y avisos de terceros.
- [ ] **POST-02**: copiar el calendario de §7 a un issue fijado o a `docs/`.
- [ ] Informe final (§6) con el porcentaje de cumplimiento por bloque y la lista de incidencias abiertas como issues de GitHub.

## 5. Riesgos ya visibles

Detectados al preparar el plan; conviene confirmarlos al principio de cada fase:

1. **WCAG 2.1.4**: hay muchos atajos de una sola tecla y el último commit añade más. Sin un modo para desactivarlos o reasignarlos, no se cumple el criterio.
2. **Texto de privacidad (PRIV-02)**: la guía de usuario explica que los datos viven en el navegador, pero no menciona la ubicación enviada a Open-Meteo ni la IP que reciben AmiiboAPI y Vercel.
3. **Borrado incompleto (PRIV-05)**: «Borrar» no elimina logros ni la espera; hay que explicarlo o añadir «Borrar todo».
4. **Cabeceras de seguridad (SEG-01)**: `vercel.json` solo define caché; no hay CSP ni HSTS explícitos.
5. **404 real (SEO-07)**: confirmar que Vercel no reescribe todo a `index.html` con código 200.
6. **Peso del bundle (REN-06)**: 5,8 MB en `dist/`; medir cuánto es carga inicial y cuánto se pide bajo demanda.
7. **hreflang (SEO-10)**: dos idiomas en una URL; decisión pendiente.

## 6. Cómo registrar los resultados

Una tabla por fase en `docs/auditoria/resultados.md`:

| ID | Estado | Evidencia | Acción | Issue |
|---|---|---|---|---|
| WCAG 2.1.4 | ❌ No cumple | Captura de los atajos de Opciones | Añadir opción «Atajos de una tecla» | #… |
| SEO-03 | ✅ Cumple | `public/sitemap.xml` | — | — |
| COM-04 | ➖ No aplica | Sin ventas (§3) | — | — |

Estados: ✅ Cumple · ⚠️ Cumple en parte · ❌ No cumple · ➖ No aplica.

**Meta:** 100 % de las medidas de prioridad **Alta** que aplican en ✅ o ⚠️ con plan, y al menos el 80 % de las de prioridad **Media**.

## 7. Calendario de revisiones (POST-02)

| Cuándo | Qué |
|---|---|
| En cada despliegue | `npm run lint && npm run build`; recorrido de teclado del flujo principal; Lighthouse de laboratorio y presupuesto del bundle; que no aparezcan dominios nuevos en Network |
| Semanal | Alertas de Dependabot y del monitor de disponibilidad |
| Mensual | Search Console; datos de campo de Core Web Vitals; enlaces rotos |
| Trimestral | Pasada de axe en todos los estados; revisión de terceros y del texto de privacidad; contraste de las habitaciones nuevas |
| Al añadir una habitación o función | Fases 2 y 3 sobre lo nuevo; si añade terceros, almacenamiento o analítica, Fase 1 completa |
| Anual | Releer [11-correcciones-y-verificacion](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/11-correcciones-y-verificacion.md) de la guía por cambios normativos |

## 8. Estimación

| Fase | Esfuerzo |
|---|---|
| 0. Preparación | ½ día |
| 1. Privacidad y legal | 1 día |
| 2. Accesibilidad | 3–4 días |
| 3. Rendimiento | 2 días |
| 4. SEO | 1 día |
| 5. Seguridad | 1 día |
| 6. UX y flujos | 1 día |
| 7. Cierre | ½ día |
| **Total auditoría** | **10–11 días** (sin contar las correcciones) |
