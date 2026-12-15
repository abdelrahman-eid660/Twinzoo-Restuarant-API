import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
  validateSync,
} from 'class-validator';

enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

enum CacheDriver {
  Memory = 'memory',
  Redis = 'redis',
}

// Only what this phase needs. Each later phase adds its own variables.
class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 7000;

  @Matches(/^mongodb(\+srv)?:\/\//, {
    message: 'DB_URI must be a MongoDB connection string',
  })
  DB_URI!: string;

  @IsEnum(CacheDriver)
  CACHE_DRIVER: CacheDriver = CacheDriver.Memory;

  @ValidateIf((env: EnvironmentVariables) => env.CACHE_DRIVER === CacheDriver.Redis)
  @IsString()
  @IsNotEmpty({ message: 'REDIS_URI is required when CACHE_DRIVER=redis' })
  REDIS_URI?: string;
}

export type Env = EnvironmentVariables;

// Never print the values themselves: they may contain secrets.
export function validateEnv(config: Record<string, unknown>): Env {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated);
  if (errors.length > 0) {
    const details = errors
      .map(
        (e) =>
          `- ${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`,
      )
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }
  return validated;
}