import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { RawIngest } from '../database/entities/raw-ingest.entity';
import { SourceAccount } from '../database/entities/source-account.entity';
import { InfluencerCurrent } from '../database/entities/influencer-current.entity';
import { CrawlTask } from '../database/entities/crawl-task.entity';
import { RBAC_ENTITIES } from '../database/entities';

/**
 * MySQL数据库配置
 * 用于主要业务数据存储
 */
export const getMySQLConfig = (configService: ConfigService): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: configService.get<string>('MYSQL_HOST', 'localhost'),
  port: configService.get<number>('MYSQL_PORT', 3306),
  username: configService.get<string>('MYSQL_USERNAME', 'root'),
  password: configService.get<string>('MYSQL_PASSWORD'),
  database: configService.get<string>('MYSQL_DATABASE', 'gimcstar_system'),
  entities: RBAC_ENTITIES, // 添加RBAC相关实体
  synchronize: false, // 禁用自动同步以避免生产环境问题
  logging: configService.get<boolean>('MYSQL_LOGGING', false),
  timezone: '+08:00',
  charset: 'utf8mb4',
  extra: {
    // MySQL连接池配置
    connectionLimit: 10,
    // 移除可能导致警告的选项
    // acquireTimeout: 60000,
    // timeout: 60000,
  },
  retryAttempts: 3,
  retryDelay: 3000,
  autoLoadEntities: false, // 禁用自动加载实体
});

/**
 * PostgreSQL数据库配置
 * 用于分析数据和复杂查询
 */
export const getPostgreSQLConfig = (configService: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get<string>('POSTGRES_HOST', 'localhost'),
  port: configService.get<number>('POSTGRES_PORT', 5432),
  username: configService.get<string>('POSTGRES_USERNAME', 'postgres'),
  password: configService.get<string>('POSTGRES_PASSWORD'),
  database: configService.get<string>('POSTGRES_DATABASE', 'gimcstar_analytics'),
  entities: [RawIngest, SourceAccount, InfluencerCurrent, CrawlTask], // 不自动加载实体，通过模块单独注册
  synchronize: false, // 禁用自动同步以避免视图冲突
  logging: configService.get<boolean>('POSTGRES_LOGGING', false),
  ssl: configService.get<string>('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
  extra: {
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
  retryAttempts: 3,
  retryDelay: 3000,
  autoLoadEntities: false, // 禁用自动加载实体
});

/**
 * 数据库连接名称常量
 */
export const DATABASE_CONNECTIONS = {
  MYSQL: 'mysql',
  POSTGRES: 'postgres',
} as const;

/**
 * 数据库配置验证
 */
export const validateDatabaseConfig = (configService: ConfigService): void => {
  const requiredMySQLVars = ['MYSQL_HOST', 'MYSQL_USERNAME', 'MYSQL_PASSWORD', 'MYSQL_DATABASE'];
  const requiredPostgresVars = ['POSTGRES_HOST', 'POSTGRES_USERNAME', 'POSTGRES_PASSWORD', 'POSTGRES_DATABASE'];
  
  const missingVars: string[] = [];
  
  [...requiredMySQLVars, ...requiredPostgresVars].forEach(varName => {
    if (!configService.get(varName)) {
      missingVars.push(varName);
    }
  });
  
  if (missingVars.length > 0) {
    throw new Error(`Missing required database environment variables: ${missingVars.join(', ')}`);
  }
};