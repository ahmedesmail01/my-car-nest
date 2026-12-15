import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('AppModule database configuration', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it.each([
    [undefined, 'mycv.db'],
    ['test', 'test.db'],
  ])('loads the database for NODE_ENV=%s', async (environment, database) => {
    vi.stubEnv('NODE_ENV', environment);
    vi.stubEnv('DB_NAME', undefined);
    await import('./app.module.js');

    expect(new ConfigService().get('DB_NAME')).toBe(database);
  });

  it.each([
    [undefined, 'mycv.db'],
    ['test', 'test.db'],
  ])('reads ormconfig for NODE_ENV=%s', async (environment, database) => {
    vi.stubEnv('NODE_ENV', environment);
    const forRoot = vi.spyOn(TypeOrmModule, 'forRoot');
    await import('./app.module.js');

    expect(forRoot).toHaveBeenCalledWith(expect.objectContaining({
      type: 'better-sqlite3',
      database,
      synchronize: false,
      autoLoadEntities: true,
    }));
  });
});
