import { CurrentUser, Public } from '@nestjs/authentication';
import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import type { User } from '../users/user.js';
import { InteractionsService } from './interactions.service.js';
import {
  type CreateCommentDto,
  createCommentSchema,
  type PageQuery,
  pageQuerySchema,
} from './posts.schemas.js';

@ApiTags('posts')
@Controller('posts/:postId/comments')
export class CommentsController {
  constructor(private readonly interactions: InteractionsService) {}

  @Public()
  @Get()
  list(
    @Param('postId') postId: string,
    @Query({ schema: pageQuerySchema }) query: PageQuery,
  ) {
    return this.interactions.listComments(postId, query);
  }

  @Public()
  @Get(':id')
  find(@Param('postId') postId: string, @Param('id') id: string) {
    return this.interactions.findComment(postId, id);
  }

  @Post()
  @ApiBearerAuth()
  async create(
    @Param('postId') postId: string,
    @Body({ schema: createCommentSchema }) { body }: CreateCommentDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const comment = await this.interactions.addComment(postId, user, body);
    res.location(comment._links.self.href);
    return comment;
  }
}
