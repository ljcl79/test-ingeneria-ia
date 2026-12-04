import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CommentEntity } from './comment.entity.js';
import { LikeEntity } from './like.entity.js';
import { toPage } from './page.js';
import { PostTagEntity } from './post-tag.entity.js';
import { PostEntity } from './post.entity.js';
import type { ListPostsQuery, Page, PostResponse } from './posts.schemas.js';
import { TagEntity } from './tag.entity.js';

const LIKES = '(SELECT COUNT(*) FROM likes l WHERE l.postId = post.id)';
const COMMENTS = '(SELECT COUNT(*) FROM comments c WHERE c.postId = post.id)';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly posts: Repository<PostEntity>,
    @InjectRepository(TagEntity)
    private readonly tags: Repository<TagEntity>,
    @InjectRepository(PostTagEntity)
    private readonly postTags: Repository<PostTagEntity>,
    @InjectRepository(LikeEntity)
    private readonly likes: Repository<LikeEntity>,
    @InjectRepository(CommentEntity)
    private readonly comments: Repository<CommentEntity>,
  ) {}

  async list(
    query: ListPostsQuery,
    userId: string | null,
  ): Promise<Page<PostResponse>> {
    const { q, tag, sort, page, limit } = query;
    const builder = this.posts
      .createQueryBuilder('post')
      .innerJoinAndSelect('post.author', 'author');

    if (q) {
      // Wildcards typed by the user are searched for literally.
      const pattern = `%${q.toLowerCase().replace(/[\\%_]/g, '\\$&')}%`;
      builder.andWhere(
        `(fold(post.title) LIKE :pattern ESCAPE '\\' OR fold(post.description) LIKE :pattern ESCAPE '\\')`,
        { pattern },
      );
    }
    tag.forEach((name, i) => {
      builder.andWhere(
        `EXISTS (SELECT 1 FROM post_tags t WHERE t.postId = post.id AND t.tagName = :tag${i})`,
        { [`tag${i}`]: name },
      );
    });

    if (sort === 'popular') {
      builder
        .addSelect(LIKES, 'like_total')
        .addSelect(COMMENTS, 'comment_total')
        .orderBy('like_total', 'DESC')
        .addOrderBy('comment_total', 'DESC')
        .addOrderBy('post.createdAt', 'DESC');
    } else {
      builder.orderBy('post.createdAt', 'DESC');
    }

    // The only join is many-to-one, so rows and posts are one to one.
    const [rows, total] = await builder
      .addOrderBy('post.id', 'ASC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getManyAndCount();

    const items = await this.toResponses(rows, userId);
    const filters: [string, string][] = [
      ...(q ? [['q', q] as [string, string]] : []),
      ...tag.map((name): [string, string] => ['tag', name]),
      ...(sort === 'popular' ? [['sort', sort] as [string, string]] : []),
    ];
    return toPage('/posts', items, total, { page, limit }, filters);
  }

  async listTags(): Promise<string[]> {
    const rows = await this.tags.find({ order: { name: 'ASC' } });
    return rows.map((row) => row.name);
  }

  private async toResponses(
    rows: PostEntity[],
    userId: string | null,
  ): Promise<PostResponse[]> {
    const postId = In(rows.map((row) => row.id));
    const [tags, likes, comments] = await Promise.all([
      this.postTags.find({ where: { postId }, order: { tagName: 'ASC' } }),
      this.likes.findBy({ postId }),
      this.comments.find({ where: { postId }, select: { postId: true } }),
    ]);

    return rows.map((row) => {
      const mine = (item: { postId: string }) => item.postId === row.id;
      const postLikes = likes.filter(mine);
      const path = `/posts/${row.id}`;
      return {
        id: row.id,
        title: row.title,
        description: row.description,
        thumbnailUrl: row.thumbnailUrl,
        createdAt: row.createdAt,
        author: { username: row.author!.username, name: row.author!.name },
        tags: tags.filter(mine).map((item) => item.tagName),
        likeCount: postLikes.length,
        commentCount: comments.filter(mine).length,
        shareCount: row.shareCount,
        likedByMe: postLikes.some((like) => like.userId === userId),
        _links: {
          likes: { href: `${path}/likes/me`, method: 'PUT' },
          comments: { href: `${path}/comments` },
          shares: { href: `${path}/shares`, method: 'POST' },
        },
      };
    });
  }
}
