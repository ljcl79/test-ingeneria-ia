import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Application-wide configuration, shared by `main.ts` and the e2e tests. */
export function setupApp(app: INestApplication): void {
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  // The docs routes are not covered by guards, so production does not get them.
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Alura 2401 API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    SwaggerModule.setup('docs', app, () =>
      SwaggerModule.createDocument(app, config),
    );
  }
}
