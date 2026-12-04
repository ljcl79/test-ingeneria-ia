# Pantalla de feed

Figma `i7lnggeA370aYjA3EyiK1n`: escritorio `23:165`, móvil `23:2`.

## Intención

Mostrar publicaciones de la comunidad. Cualquiera puede ver el feed; solo un usuario autenticado puede comentar y dar like.

## Pedido por el usuario

- Implementar la pantalla de feed según Figma, reutilizando lo existente y las reglas de `CLAUDE.md`.
- Modelos y migraciones en el backend.
- Seed con publicaciones falsas.
- Placeholder cuando el thumbnail no existe.
- Anónimo: ve el feed, sin comentar ni dar like. Autenticado: todo.
- Comentarios en un diálogo sobre el feed.

Todo lo que sigue es propuesta, corregible antes de aprobar.

## Enfoques

**Comentarios**

| Opción | A favor | En contra |
|---|---|---|
| **A. Diálogo (elegida)** | no cambia de pantalla ni pide router | sin enlace propio por publicación |
| B. Página `/posts/:id` | enlace real | pantalla sin diseño, router |
| C. Despliegue bajo la tarjeta | simple | descuadra la grilla |

**Contadores:** calcularlos al consultar (elegido: siempre correctos, volumen pequeño) frente a columnas de contador (lecturas más rápidas, riesgo de desfase). Compartidos es la excepción: no hay entidad por compartido, así que es una columna.

## Rutas del frontend

- `/` pasa a ser el feed (el anónimo debe poder verlo).
- El login se mueve a `/login`; `/registro` se mantiene.
- Tras login o registro se navega a `/`; sustituye al saludo actual.
- Sigue sin librería de router.

## Datos

Migración nueva sobre TypeORM/SQLite:

- `users.username`: único. Se deriva de la parte local del correo (minúsculas, sin símbolos, con sufijo numérico si choca). La migración lo rellena para los usuarios existentes. El formulario de registro no cambia.
- `posts`: id, authorId, title, description, thumbnailUrl (nullable), shareCount, createdAt.
- `tags` (nombre único) y `post_tags`.
- `likes`: clave (postId, userId).
- `comments`: id, postId, authorId, body (1 a 500 caracteres), createdAt.

La migración debe conservar los datos de una base existente.

## API

| Método y ruta | Acceso | Resultado |
|---|---|---|
| `GET /posts?q&tag&sort=recent\|popular&page&limit` | público | página con autor, etiquetas, contadores, `likedByMe`, enlaces |
| `GET /tags` | público | etiquetas |
| `PUT /posts/:id/likes/me` | token | 204, idempotente |
| `DELETE /posts/:id/likes/me` | token | 204, idempotente |
| `GET /posts/:id/comments?page&limit` | público | página de comentarios |
| `GET /posts/:id/comments/:commentId` | público | un comentario |
| `POST /posts/:id/comments` | token | 201 con `Location` |
| `POST /posts/:id/shares` | público | 201 con el nuevo contador |

- Publicación inexistente: 404. Parámetros inválidos: 400.
- `q` busca en título y descripción. Varias `tag` exigen todas.
- "Populares": más likes, luego más comentarios, luego más reciente.
- Cabeceras de caché: `no-store` cuando la respuesta depende del usuario; caché corta en `/tags`.
- `POST /auth/tokens` acepta `email` **o** `username`; sigue siendo compatible. `GET /users/me` añade `username`.
- Verificar al planificar cómo `@nestjs/authentication` permite identificar al usuario en una ruta pública (para `likedByMe`). Un token inválido o vencido en `GET /posts` no debe impedir ver el feed.

## Seed

- `pnpm backend:seed`. Idempotente; se niega a correr con `NODE_ENV=production`.
- Autores del diseño (sofia, mateo, julio, valeria, diego, camila) con una contraseña de desarrollo documentada.
- Unas 12 publicaciones con etiquetas, likes y comentarios. Las 6 primeras replican el diseño con sus imágenes, descargadas a `apps/frontend/public/posts/`.
- Algunas sin thumbnail y una con ruta rota, para ver el placeholder.

## Placeholder

Un componente de miniatura muestra la imagen y, si la URL es nula o falla al cargar, un bloque del mismo tamaño con un icono y el texto "Sin vista previa". El backend devuelve `null`, no inventa imágenes.

## Pantalla

- Escritorio: barra lateral, buscador, etiquetas con "Limpiar todo", pestañas Recientes/Populares, grilla de 2 columnas.
- Móvil: cabecera con logo y "Publicar", una columna, barra de navegación inferior.
- Botón "Cargar más" para paginar (no está en el diseño).
- Estados de carga, error con reintento y sin resultados (no están en el diseño).

Interacciones:

- `</>` es el like; el estado activo se distingue por algo más que el color.
- Compartir copia al portapapeles `/?post=<id>`, avisa "Enlace copiado" y suma el contador. Abrir ese enlace muestra el feed (no resalta la publicación).
- Comentar abre el diálogo con la lista y el formulario.
- Anónimo: al dar like ve un aviso con enlace a `/login`; en el diálogo lee comentarios y ve el mismo enlace en lugar del formulario.
- Sesión vencida (401 al actuar): se borra el token y se trata como anónimo.
- "Salir" cierra sesión; para el anónimo ese lugar dice "Iniciar sesión".
- "Publicar", "Perfil" y "Sobre nosotros" se muestran deshabilitados, sin función.

## Componentes

Reutilizar `Button` (añadir variante con borde), `Icon` (añadir glifos del Figma), `Input`, `Heading`, `TextLink`, `BrandLockup` y los tokens de `@theme`.

- Átomos: `Avatar`, `Tag`.
- Moléculas: `SearchField`, `SortTabs`, `PostThumbnail`, `PostActions`, `AuthorBadge`.
- Organismos: `SideNav`, `FeedFilters`, `PostCard`, `PostList`, `CommentsDialog` (`<dialog>` nativo).
- Plantilla `FeedTemplate`, página `FeedPage` (única que pide datos).

## Calidad

- TDD. Test junto a cada componente, `FeedPage.a11y.test.tsx` y `/` en `e2e/a11y.spec.ts`.
- WCAG 2.1 AA según `CLAUDE.md`.
- Tests unitarios y e2e de la API, incluidos los 401 del anónimo.
- Comprobación final en navegador, anónimo y autenticado, comparando con Figma.

## Fuera de alcance

Crear o editar publicaciones, perfil, "Sobre nosotros", borrar comentarios, login social, router, librería de datos.

## A criterio de quien implemente

Nombres internos, reparto en módulos del backend, textos menores y retardo del buscador.
