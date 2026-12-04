import { CurrentUser, Public } from '@nestjs/authentication';
import { Body, Controller, Get, Header, Post, Res } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { toOpenApiSchema } from '../openapi.js';
import type { User } from './user.js';
import {
  createUserSchema,
  type CreateUserDto,
  type UserResponse,
  userResponseSchema,
} from './users.schemas.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Register a user' })
  @ApiCreatedResponse({
    schema: toOpenApiSchema(userResponseSchema),
    headers: { Location: { schema: { type: 'string' } } },
  })
  @ApiBadRequestResponse({ description: 'Invalid body' })
  @ApiConflictResponse({ description: 'Email already registered' })
  async create(
    @Body({ schema: createUserSchema }) body: CreateUserDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserResponse> {
    const user = await this.usersService.register(body);
    res.location(`/users/${user.id}`);
    return toResponse(user);
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the signed-in user' })
  @ApiOkResponse({ schema: toOpenApiSchema(userResponseSchema) })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid token' })
  me(@CurrentUser() user: User): UserResponse {
    return toResponse(user);
  }
}

function toResponse({
  id,
  name,
  username,
  email,
  createdAt,
}: User): UserResponse {
  return {
    id,
    name,
    username,
    email,
    createdAt,
    _links: {
      self: { href: '/users/me' },
      tokens: { href: '/auth/tokens', method: 'POST' },
    },
  };
}
