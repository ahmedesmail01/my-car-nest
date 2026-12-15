import { DataSource } from 'typeorm';
import dbConfig from './ormconfig.js';

// The npm script builds first so decorator metadata is available to TypeORM.
const { autoLoadEntities, ...options } = dbConfig;

export default new DataSource({
  ...options,
  // Set to :memory: to generate an initial schema without touching existing data.
  database: process.env.TYPEORM_DATABASE ?? options.database,
  entities: [new URL('./dist/**/*.entity.js', import.meta.url).pathname],
});
