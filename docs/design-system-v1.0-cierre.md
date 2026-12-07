# Dreamy Tours Design System v1.0 — cierre

## Alcance

Fase 10 extiende el sistema aprobado en los catálogos de destinos y categorías que comparten la arquitectura de `PageContent.astro`. Se actualizaron 36 páginas localizadas: 12 en español, 12 en inglés y 12 en portugués brasileño. No se incluyen portada, fichas individuales de tours, artículos ni checkout. Las reseñas y el orden de secciones se conservaron; las fases 7.1 y 8.2 siguen canceladas.

## Componentes y reglas

- `global.css` centraliza tokens, tipografía, superficies, colores, bordes, radios, sombras, espaciado y breakpoints; conservar sus valores como fuente única y evitar nuevos valores paralelos.
- `PageContent.astro` y `categoryTourSections.ts` componen las secciones disponibles en el contenido publicado. No se crea una sección cuando falta contenido.
- `SectionHeading.astro` y `SectionDivider.astro` unifican encabezados y separadores; `button.astro` mantiene los estilos y estados compartidos de botones.
- `HomeTourCard.astro` es la tarjeta única, con variantes configuradas por `documentId`. Mantiene títulos completos, imágenes con `object-cover`, ALT y carga diferida, además del CTA comercial.
- `TourCategoryChooser.astro` presenta la comparación; `TourCategoryInfo.astro`, las pestañas informativas; `HomePost.astro` y `CardPostHome.astro`, el contenido editorial; `MobileCardCarousel.astro` conserva el patrón de carrusel móvil disponible.
- La sección de reseñas (`ReviewsWall.astro`) mantiene su diseño y comportamiento originales. FAQ y acordeones conservan el patrón accesible aprobado.

### Variantes de catálogo

- **Standard:** tres tarjetas en catálogo amplio; imágenes conservan las alturas existentes de 245, 275 y 300 px. Las características se adaptan al ancho efectivo de la tarjeta (tres, dos o una columna) sin recortar textos. CTA alineados al pie de la fila.
- **Compact:** cuatro tarjetas para Paquetes Perú; fotografía con relación 3:2 y dimensiones reservadas antes de cargar.
- Contenedor máximo: 1440 px. Paddings aprobados: 16, 24 y 32 px; gaps de 16 y 24 px. Catálogo: una columna en móvil, dos desde 768 px, tres desde 1024 px; Compact pasa a cuatro desde 1280 px. Mantener los breakpoints existentes como fuente de verdad.
- Comparación móvil: recomendaciones en acordeones nativos, todos los títulos visibles y primer panel abierto; se permiten varios abiertos. Desde 768 px se conserva la comparación de dos columnas. Sin autoplay ni duplicación del contenido.
- Comparación, pestañas, blogs y FAQ solo aparecen con contenido correspondiente publicado; no se modifica el orden editorial ni se añade contenido de fallback en español.

## Páginas actualizadas

Se generaron 12 rutas por idioma (36 páginas localizadas). Standard: 11 grupos por idioma, 33 páginas. Compact: Paquetes Perú, una página por idioma, 3 páginas.

| Idioma | Grupos incluidos |
|---|---|
| ES | Arequipa, Bolivia, Camino Inca, Chile, Cusco, Ica, Iquitos, Lima, Paquetes Perú, Puerto Maldonado, Puno, Treks alternativos |
| EN | Alternative Treks, Arequipa, Bolivia, Chile, Cusco, Ica, Inca Trail, Iquitos, Lima, Peru Packages, Puerto Maldonado, Puno |
| PT-BR | Arequipa, Bolívia, Chile, Cusco, Ica, Iquitos, Lima, Pacotes Peru, Puerto Maldonado, Puno, Trilha Inca, Trilhas alternativas |

Las traducciones de interfaz se mantienen en `src/i18n/ui.ts`; el texto editorial localizado sigue siendo responsabilidad del contenido publicado en Strapi.

## Incidencias y trabajo aplazado

- La suite completa tenía un fallo preexistente en `languageSelectors.test.ts` al importar un estilo generado de `MobileMenu.astro`; el baseline registrado fue 264 aprobadas y 1 fallida. No se alteró aquí.
- El build informa de un chunk superior a 500 kB. La división de chunks queda aplazada para una tarea de rendimiento independiente.
- Persisten avisos de terminaciones LF/CRLF en archivos existentes; no se normalizaron para evitar cambios ajenos.
- Astro Check registró 25 hints informativos, sin errores ni advertencias bloqueantes.
- En páginas PT se detectaron títulos editoriales con texto en español (por ejemplo, páginas de Iquitos y Lima). Requieren corrección de contenido en Strapi, fuera de este alcance; no se sustituyó contenido ni se usó español como fallback de interfaz.
- Para la compilación completa se requiere `VITE_STRAPI_URL` temporal. La validación previa usó el origen aprobado solo para lecturas; no guardó variables persistentes ni tokens.
- No se modificaron Strapi, datos, mapas, metadatos/URLs, seguridad, infraestructura ni dependencias.

## Validación registrada de Fase 10

Resultados ya obtenidos; no se repiten como parte de este cierre: Node portátil 22.23.5 y Bun 1.3.14; Astro Check: 425 archivos, 0 errores, 0 warnings y 25 hints; build completo exitoso (código 0, aproximadamente 2m45s); prueba dirigida de categorías 5/5; lint dirigido y `git diff --check` aprobados. La revisión de las 36 rutas confirmó 12 por idioma, 33 Standard y 3 Compact, enlaces localizados y canonical/hreflang válidos. Se comprobaron diseños ES/EN/PT en 390, 768 y 1440 px sin desbordamiento horizontal. Sitemap: 933 URLs únicas. La galería de revisión existente está fuera del repositorio en `%LOCALAPPDATA%\Temp\dreamy-design-fase10\gallery.html` y su subcarpeta `gallery`.

## Inventario acumulado pendiente de publicación

El inventario observado para este cierre consta de los siguientes 26 archivos versionados modificados y un componente nuevo de fases anteriores. El documento actual es el único archivo añadido por el cierre. Verificar el estado real antes de preparar cualquier publicación.

```text
src/components/content/PageContent.astro
src/components/layout/MobileMenu.astro
src/components/layout/SEO.astro
src/components/layout/TourSearch.tsx
src/components/sections/HomePost.astro
src/components/sections/ReviewsWall.astro
src/components/sections/TourCategoryChooser.astro
src/components/sections/TourCategoryInfo.astro
src/components/ui/CardPostHome.astro
src/components/ui/HomeTourCard.astro
src/components/ui/MobileCardCarousel.astro
src/components/ui/SectionDivider.astro
src/components/ui/SectionHeading.astro
src/components/ui/button.astro
src/data/sitemapExclusions.json
src/i18n/ui.ts
src/lib/categoryTourSections.test.ts
src/lib/categoryTourSections.ts
src/lib/i18n.test.ts
src/lib/i18n.ts
src/lib/sitemapPolicy.test.ts
src/lib/sitemapPolicy.ts
src/pages/es/disponibilidad-machu-picchu.astro
src/pages/es/pre-reserva-machu-picchu.astro
src/pages/machu-picchu-availability.astro
src/pages/pt/disponibilidade-machu-picchu.astro
src/styles/global.css
docs/design-system-v1.0-cierre.md
```

Los cambios de calendario, sitemap, i18n y componentes compartidos pertenecen a fases acumuladas y no son cambios exclusivos de Fase 10. No incluir archivos locales, credenciales, artefactos de `artifacts/` ni capturas sin revisar su necesidad.

## Comandos para publicación y reversión

**Preparación solamente; no ejecutados ni autorizados todavía.** En `main`, revisar primero la base remota y el inventario. Si `origin/main` avanzó o hay cambios ajenos, detenerse y reconciliar antes de publicar. Evitar `git add -A` para no incorporar archivos locales.

```powershell
git fetch origin
git status --short
git rev-list --left-right --count origin/main...HEAD
git diff --check
git add -- src/components/content/PageContent.astro src/components/layout/MobileMenu.astro src/components/layout/SEO.astro src/components/layout/TourSearch.tsx src/components/sections/HomePost.astro src/components/sections/ReviewsWall.astro src/components/sections/TourCategoryChooser.astro src/components/sections/TourCategoryInfo.astro src/components/ui/CardPostHome.astro src/components/ui/HomeTourCard.astro src/components/ui/MobileCardCarousel.astro src/components/ui/SectionDivider.astro src/components/ui/SectionHeading.astro src/components/ui/button.astro src/data/sitemapExclusions.json src/i18n/ui.ts src/lib/categoryTourSections.test.ts src/lib/categoryTourSections.ts src/lib/i18n.test.ts src/lib/i18n.ts src/lib/sitemapPolicy.test.ts src/lib/sitemapPolicy.ts src/pages/es/disponibilidad-machu-picchu.astro src/pages/es/pre-reserva-machu-picchu.astro src/pages/machu-picchu-availability.astro src/pages/pt/disponibilidade-machu-picchu.astro src/styles/global.css docs/design-system-v1.0-cierre.md
git diff --cached --check
git diff --cached --stat
git commit -m "Cierra Design System v1.0 de Dreamy Tours"
git push origin main
```

Antes del commit, confirmar manualmente que el contenido staged sea exactamente el inventario aprobado. Para revertir un commit publicado, preservar el historial con un commit nuevo:

```powershell
git revert <SHA-del-commit-publicado>
git push origin main
```

La reversión también requiere autorización expresa; no usar reset ni force push.
