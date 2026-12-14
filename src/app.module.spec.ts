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

  it('requires DB_NAME before creating the database connection', async () => {
    const forRootAsync = vi.spyOn(TypeOrmModule, 'forRootAsync');
    await import('./app.module.js');
    const options = forRootAsync.mock.calls[0][0];
    vi.stubEnv('DB_NAME', undefined);

    expect(() => options.useFactory!(new ConfigService())).toThrow('DB_NAME');
  });
});
