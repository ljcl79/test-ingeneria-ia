import { Public, TokenService } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Header,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { toOpenApiSchema } from '../openapi.js';
import {
  createTokenSchema,
  type CreateTokenDto,
  type TokenResponse,
  tokenResponseSchema,
} from './auth.schemas.js';
import { CredentialsService } from './credentials.service.js';

@ApiTags('auth')
@Controller('auth/tokens')
export class TokensController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly tokenService: TokenService,
  ) {}

  @Public()
  @Post()
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Sign in: create a JWT access token' })
  @ApiCreatedResponse({ schema: toOpenApiSchema(tokenResponseSchema) })
  @ApiBadRequestResponse({ description: 'Invalid body' })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  async create(
    @Body({ schema: createTokenSchema }) body: CreateTokenDto,
  ): Promise<TokenResponse> {
    const user = await this.credentialsService.verify(
      // The schema guarantees exactly one of the two.
      (body.email ?? body.username)!,
      body.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const { accessToken, expiresIn } = await this.tokenService.issue(user.id, {
      method: 'password',
    });
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      _links: { me: { href: '/users/me' } },
    };
  }
}
