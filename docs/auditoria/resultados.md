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
