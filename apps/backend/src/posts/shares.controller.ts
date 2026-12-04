import { Public } from '@nestjs/authentication';
import { Controller, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InteractionsService } from './interactions.service.js';

@ApiTags('posts')
@Controller('posts/:postId/shares')
export class SharesController {
  constructor(private readonly interactions: InteractionsService) {}

  @Public()
  @Post()
  async create(@Param('postId') postId: string) {
    return {
      shareCount: await this.interactions.share(postId),
      _links: { comments: { href: `/posts/${postId}/comments` } },
    };
  }
}
