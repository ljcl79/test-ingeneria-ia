import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { User } from '../users/user.js';
import { CommentEntity } from './comment.entity.js';
import { LikeEntity } from './like.entity.js';
import { toPage } from './page.js';
import { PostEntity } from './post.entity.js';
import type { CommentResponse, Page, PageQuery } from './posts.schemas.js';

/** Likes, comments and shares of a post. Each method answers 404 without it. */
@Injectable()
export class InteractionsService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly posts: Repository<PostEntity>,
    @InjectRepository(LikeEntity)
    private readonly likes: Repository<LikeEntity>,
    @InjectRepository(CommentEntity)
    private readonly comments: Repository<CommentEntity>,
  ) {}

  async like(postId: string, userId: string): Promise<void> {
    await this.requirePost(postId);
    await this.likes
      .createQueryBuilder()
      .insert()
      .values({ postId, userId })
      .orIgnore()
      .execute();
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.requirePost(postId);
    await this.likes.delete({ postId, userId });
  }

  async share(postId: string): Promise<number> {
    await this.requirePost(postId);
    await this.posts.increment({ id: postId }, 'shareCount', 1);
    const post = await this.posts.findOneByOrFail({ id: postId });
    return post.shareCount;
  }

  async listComments(
    postId: string,
    query: PageQuery,
  ): Promise<Page<CommentResponse>> {
    await this.requirePost(postId);
    const [rows, total] = await this.comments.findAndCount({
      where: { postId },
      relations: { author: true },
      order: { createdAt: 'ASC', id: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return toPage(
      `/posts/${postId}/comments`,
      rows.map((row) => toResponse(row, row.author!)),
      total,
      query,
    );
  }

  async findComment(postId: string, id: string): Promise<CommentResponse> {
    const row = await this.comments.findOne({
      where: { id, postId },
      relations: { author: true },
    });
    if (!row) {
      throw new NotFoundException('Comment not found');
    }
    return toResponse(row, row.author!);
  }

  async addComment(
    postId: string,
    author: User,
    body: string,
  ): Promise<CommentResponse> {
    await this.requirePost(postId);
    const comment = {
      id: randomUUID(),
      postId,
      authorId: author.id,
      body,
      createdAt: new Date().toISOString(),
    };
    await this.comments.insert(comment);
    return toResponse(comment, author);
  }

  private async requirePost(id: string): Promise<void> {
    if (!(await this.posts.existsBy({ id }))) {
      throw new NotFoundException('Post not found');
    }
  }
}

function toResponse(
  { id, postId, body, createdAt }: CommentEntity,
  { username, name }: { username: string; name: string },
): CommentResponse {
  return {
    id,
    body,
    createdAt,
    author: { username, name },
    _links: { self: { href: `/posts/${postId}/comments/${id}` } },
  };
}
