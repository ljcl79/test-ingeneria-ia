import type { ApiResponseSchemaHost } from '@nestjs/swagger';
import { z } from 'zod';

/** Response bodies are not validated, so their schemas are converted by hand. */
export function toOpenApiSchema(
  schema: z.ZodType,
): ApiResponseSchemaHost['schema'] {
  return z.toJSONSchema(schema, {
    target: 'openapi-3.0',
  }) as ApiResponseSchemaHost['schema'];
}
