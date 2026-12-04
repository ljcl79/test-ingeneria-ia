import { Authenticate, CurrentUser, Public } from '@nestjs/authentication';
import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { User } from '../users/user.js';
import {
  type ListPostsQuery,
  listPostsSchema,
  type Page,
  type PostResponse,
} from './posts.schemas.js';
import { PostsService } from './posts.service.js';

@ApiTags('posts')
@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // Optional rather than public, so a signed-in visitor gets `likedByMe`.
  @Authenticate({ optional: true })
  @Get('posts')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'List posts' })
  list(
    @Query({ schema: listPostsSchema }) query: ListPostsQuery,
    @CurrentUser() user: User | null,
  ): Promise<Page<PostResponse>> {
    return this.postsService.list(query, user?.id ?? null);
  }

  @Public()
  @Get('tags')
  @Header('Cache-Control', 'public, max-age=60')
  @ApiOperation({ summary: 'List tags' })
  async tags() {
    return {
      items: await this.postsService.listTags(),
      _links: { self: { href: '/tags' }, posts: { href: '/posts' } },
    };
  }
}
