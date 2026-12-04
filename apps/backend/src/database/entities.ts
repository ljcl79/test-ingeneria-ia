import { CommentEntity } from '../posts/comment.entity.js';
import { LikeEntity } from '../posts/like.entity.js';
import { PostTagEntity } from '../posts/post-tag.entity.js';
import { PostEntity } from '../posts/post.entity.js';
import { TagEntity } from '../posts/tag.entity.js';
import { UserEntity } from '../users/user.entity.js';

/** Every entity, for data sources created outside Nest. */
export const entities = [
  UserEntity,
  PostEntity,
  TagEntity,
  PostTagEntity,
  LikeEntity,
  CommentEntity,
];
