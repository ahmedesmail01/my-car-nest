const dbConfig = {
    type: 'better-sqlite3',
    synchronize: false,
    autoLoadEntities: true,
    migrations: ['migrations/*.js'],
};

switch (process.env.NODE_ENV ?? 'development') {
    case 'development':
        dbConfig.database = 'mycv.db';
        break;
    case 'test':
        dbConfig.database = process.env.E2E_DB_NAME ?? 'test.db';
        dbConfig.migrationsRun = true;
        break;
    case 'production':
        dbConfig.type = 'postgres',
        dbConfig.url = process.env.DATA_BASE_URL,
        dbConfig.migrationsRun = true,
        dbConfig.entities = ['**/*.entity.js'],
       dbConfig.ssl = {
            rejectUnauthorized: false
        }
    default:
        throw new Error(`Unsupported database environment: ${process.env.NODE_ENV}`);
}

export default dbConfig;
