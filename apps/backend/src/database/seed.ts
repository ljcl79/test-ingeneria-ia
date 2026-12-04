import { PasswordHasher } from '@nestjs/authentication';
import type { DataSource, EntityTarget, ObjectLiteral } from 'typeorm';
import { CommentEntity } from '../posts/comment.entity.js';
import { LikeEntity } from '../posts/like.entity.js';
import { PostTagEntity } from '../posts/post-tag.entity.js';
import { PostEntity } from '../posts/post.entity.js';
import { TagEntity } from '../posts/tag.entity.js';
import { UsersRepository } from '../users/users.repository.js';
import { UserEntity } from '../users/user.entity.js';

/** Development only: the seeded accounts share this password. */
const PASSWORD = 'codeconnect123';

const AUTHORS = ['Sofia', 'Mateo', 'Julio', 'Valeria', 'Diego', 'Camila'];

const COMMENTS = [
  '¡Qué buen trabajo! Me sirve mucho.',
  '¿Compartes el repositorio?',
  'Probado con teclado y funciona muy bien.',
  'Me gusta cómo resolviste el contraste.',
];

interface SeedPost {
  title: string;
  description: string;
  author: string;
  tags: string[];
  image: string | null;
  likes: number;
  comments: number;
  shares: number;
}

// Newest first; the first six are the ones in the design.
// prettier-ignore
const POSTS: SeedPost[] = [
  { title: 'Sistema de diseño minimalista para apps móviles', description: 'Componentes reutilizables en React y Tailwind listos para integrar en flujos de autenticación y tarjetas.', author: 'sofia', tags: ['Front-end', 'React', 'Móvil'], image: 'sistema-diseno', likes: 4, comments: 2, shares: 8 },
  { title: 'Panel de analíticas en modo oscuro con gráficas', description: 'Estructura modular con carga de archivos, notificaciones en tiempo real y anillos de progreso accesibles.', author: 'mateo', tags: ['Front-end', 'React', 'Accesibilidad'], image: 'panel-analiticas', likes: 6, comments: 4, shares: 15 },
  { title: 'Botones táctiles con estados accesibles en CSS', description: 'Colección de controles circulares con foco visible, transiciones suaves y soporte completo de teclado.', author: 'julio', tags: ['Front-end', 'CSS', 'Accesibilidad'], image: 'botones-tactiles', likes: 5, comments: 1, shares: 11 },
  { title: 'Flujo de reservas móvil con selector de horarios', description: 'Interfaz responsiva diseñada para citas rápidas con tarjetas de servicio y calendario semanal interactivo.', author: 'valeria', tags: ['Front-end', 'Móvil'], image: 'reservas-movil', likes: 6, comments: 3, shares: 21 },
  { title: 'Ecualizador y controles deslizantes en tiempo real', description: 'Implementación ligera sin dependencias externas usando Canvas y variables CSS para alto rendimiento.', author: 'diego', tags: ['Front-end', 'CSS'], image: 'ecualizador', likes: 3, comments: 1, shares: 7 },
  { title: 'Librería de componentes ligeros para formularios', description: 'Inputs, interruptores y calendarios con validación nativa y contraste verificado para equipos front-end.', author: 'camila', tags: ['Front-end', 'React', 'Accesibilidad'], image: 'libreria-formularios', likes: 5, comments: 2, shares: 13 },
  { title: 'Guía de foco visible para interfaces oscuras', description: 'Patrones de contorno y contraste que se mantienen legibles sobre fondos profundos.', author: 'sofia', tags: ['Accesibilidad', 'CSS'], image: null, likes: 2, comments: 1, shares: 3 },
  { title: 'Hook de React para formularios por pasos', description: 'Estado y validación de un asistente de varios pasos sin librerías externas.', author: 'mateo', tags: ['React'], image: null, likes: 1, comments: 0, shares: 2 },
  { title: 'Tarjetas fluidas con container queries', description: 'La misma tarjeta se adapta a la columna que la contiene, no al tamaño de la ventana.', author: 'julio', tags: ['Front-end', 'CSS'], image: 'no-existe', likes: 3, comments: 2, shares: 5 },
  { title: 'Navegación inferior accesible para móviles', description: 'Barra con áreas táctiles amplias y estado actual anunciado a lectores de pantalla.', author: 'valeria', tags: ['Móvil', 'Accesibilidad'], image: null, likes: 4, comments: 0, shares: 4 },
  { title: 'Gráficas con Canvas sin perder accesibilidad', description: 'Cada gráfica ofrece una tabla equivalente para quien no puede verla.', author: 'diego', tags: ['Accesibilidad'], image: null, likes: 0, comments: 1, shares: 1 },
  { title: 'Tokens de diseño compartidos con Tailwind', description: 'Colores, tipografía y radios definidos una sola vez en el tema.', author: 'camila', tags: ['Front-end', 'CSS'], image: null, likes: 2, comments: 0, shares: 0 },
];

export async function seed(
  dataSource: DataSource,
  env: NodeJS.ProcessEnv = process.env,
): Promise<void> {
  if (env.NODE_ENV === 'production') {
    throw new Error('The seed creates known passwords: not for production');
  }

  /** Inserts the row unless it is already there. */
  const add = <T extends ObjectLiteral>(entity: EntityTarget<T>, row: T) =>
    dataSource
      .createQueryBuilder()
      .insert()
      .into(entity)
      .values(row)
      .orIgnore()
      .updateEntity(false)
      .execute();

  const users = new UsersRepository(dataSource.getRepository(UserEntity));
  const passwordHash = await new PasswordHasher().hash(PASSWORD);
  const ids = new Map<string, string>();
  for (const name of AUTHORS) {
    const email = `${name.toLowerCase()}@codeconnect.dev`;
    await users.create({ name, email, passwordHash });
    const stored = await users.findCredentials(email);
    ids.set(name.toLowerCase(), stored!.user.id);
  }
  const userIds = [...ids.values()];
  const date = (day: number, minute = 0) =>
    new Date(Date.UTC(2026, 10, day, 12, minute)).toISOString();

  for (const [i, post] of POSTS.entries()) {
    const id = `seed-post-${i + 1}`;
    const day = POSTS.length - i;
    await add(PostEntity, {
      id,
      authorId: ids.get(post.author)!,
      title: post.title,
      description: post.description,
      thumbnailUrl: post.image && `/posts/${post.image}.png`,
      shareCount: post.shares,
      createdAt: date(day),
    });
    for (const name of post.tags) {
      await add(TagEntity, { name });
      await add(PostTagEntity, { postId: id, tagName: name });
    }
    for (const userId of userIds.slice(0, post.likes)) {
      await add(LikeEntity, { postId: id, userId });
    }
    for (let n = 0; n < post.comments; n++) {
      await add(CommentEntity, {
        id: `${id}-comment-${n + 1}`,
        postId: id,
        authorId: userIds[(i + n + 1) % userIds.length]!,
        body: COMMENTS[n % COMMENTS.length]!,
        createdAt: date(day, n + 1),
      });
    }
  }
}
