import { AuthenticationModule } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { jwtSecret } from './auth/jwt-secret.js';
import { databaseOptions } from './database/database.options.js';
import { PostsModule } from './posts/posts.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({ ...databaseOptions(), autoLoadEntities: true }),
    }),
    // Registers a global guard: every route needs a token unless marked @Public().
    AuthenticationModule.forRootAsync({
      useFactory: () => ({
        accessToken: { key: jwtSecret(), issuer: 'alura-2401-api', ttl: '1h' },
        refreshToken: false,
      }),
    }),
    UsersModule,
    AuthModule,
    PostsModule,
  ],
})
export class AppModule {}
