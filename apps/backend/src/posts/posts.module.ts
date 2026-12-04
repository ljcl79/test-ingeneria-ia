import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentEntity } from './comment.entity.js';
import { CommentsController } from './comments.controller.js';
import { InteractionsService } from './interactions.service.js';
import { LikesController } from './likes.controller.js';
import { SharesController } from './shares.controller.js';
import { LikeEntity } from './like.entity.js';
import { PostTagEntity } from './post-tag.entity.js';
import { PostEntity } from './post.entity.js';
import { PostsController } from './posts.controller.js';
import { PostsService } from './posts.service.js';
import { TagEntity } from './tag.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PostEntity,
      TagEntity,
      PostTagEntity,
      LikeEntity,
      CommentEntity,
    ]),
  ],
  controllers: [
    PostsController,
    LikesController,
    CommentsController,
    SharesController,
  ],
  providers: [PostsService, InteractionsService],
})
export class PostsModule {}
