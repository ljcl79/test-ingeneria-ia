import { CurrentUser } from '@nestjs/authentication';
import { Controller, Delete, HttpCode, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { User } from '../users/user.js';
import { InteractionsService } from './interactions.service.js';

@ApiTags('posts')
@ApiBearerAuth()
@Controller('posts/:postId/likes/me')
export class LikesController {
  constructor(private readonly interactions: InteractionsService) {}

  @Put()
  @HttpCode(204)
  like(@Param('postId') postId: string, @CurrentUser() user: User) {
    return this.interactions.like(postId, user.id);
  }

  @Delete()
  @HttpCode(204)
  unlike(@Param('postId') postId: string, @CurrentUser() user: User) {
    return this.interactions.unlike(postId, user.id);
  }
}
