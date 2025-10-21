import { Module, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, InjectDataSource } from '@nestjs/typeorm';
import { RedisModule } from '@nestjs-modules/ioredis';
import { WinstonModule } from 'nest-winston';
import { InjectRedis } from '@nestjs-modules/ioredis';
import { JwtModule } from '@nestjs/jwt';
import Redis from 'ioredis';
import { DataSource } from 'typeorm';

// 配置文件
import { getAppConfig } from './config/app.config';
import { getMySQLConfig, getPostgreSQLConfig } from './config/database.config';
import { getRedisConfig } from './config/redis.config';
import { getLoggerConfig } from './config/logger.config';

// 公共模块
import { CommonModule } from './common/common.module';

// 原有控制器和服务
import { AppController } from './app.controller';
import { AppService } from './app.service';

// 用户管理
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PermissionsModule } from './permissions/permissions.module';
import { RolesModule } from './roles/roles.module';
import { MenuModule } from './menu/menu.module';
import { SearchModule } from './modules/search/search.module';
import { TagsModule } from './tags/tags.module';
import { InfluencerModule } from './modules/influencer/influencer.module';
import { InfluencerCurrentModule } from './modules/influencer-current/influencer-current.module';
import { RawIngestModule } from './modules/raw-ingest/raw-ingest.module';
import { CrawlTaskModule } from './modules/crawl-task/crawl-task.module';
import { SourceAccountModule } from './modules/source-account/source-account.module';
import { SqlbotModule } from './modules/sqlbot/sqlbot.module';
import { HealthController } from './common/health/health.controller';

/**
 * 主应用模块
 * 整合所有配置和功能模块
 */
@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      load: [getAppConfig],
      envFilePath: ['.env'],
    }),

    // 日志模块
    WinstonModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => getLoggerConfig(configService),
    }),

    // MySQL数据库连接
    TypeOrmModule.forRootAsync({
      name: 'mysql',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...getMySQLConfig(configService),
        synchronize: false, // 禁用自动同步以避免生产环境问题
      }),
    }),

    // PostgreSQL数据库连接
    TypeOrmModule.forRootAsync({
      name: 'postgres',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...getPostgreSQLConfig(configService),
        synchronize: false, // 禁用自动同步以避免重复索引问题
      }),
    }),

    // Redis连接
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'single',
        options: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get('REDIS_PORT', 6379),
          password: configService.get('REDIS_PASSWORD') || undefined,
          db: configService.get('REDIS_DB', 0),
        },
      }),
    }),

    // JWT 配置
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
        issuer: process.env.JWT_ISSUER || 'gimcstar-light-system',
        audience: process.env.JWT_AUDIENCE || 'gimcstar-users',
      },
    }),

    // 公共模块
    CommonModule,
    
    // 功能模块
    AuthModule,
    
    // 业务模块
    UsersModule,
    PermissionsModule,
    RolesModule,
    MenuModule,
    SearchModule,
    TagsModule,
    InfluencerModule,
    InfluencerCurrentModule,
    RawIngestModule,
    CrawlTaskModule,
    SourceAccountModule,
    SqlbotModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule implements OnModuleInit {
  private readonly logger = new Logger(AppModule.name);

  constructor(
    private readonly configService: ConfigService,
    @InjectRedis() private readonly redis: Redis,
    @InjectDataSource('mysql') private readonly mysqlDataSource: DataSource,
    @InjectDataSource('postgres') private readonly postgresDataSource: DataSource,
  ) {}

  async onModuleInit() {
    this.logger.log('🚀 应用模块初始化完成');
    
    // 检查MySQL连接状态
    try {
      if (this.mysqlDataSource.isInitialized) {
        await this.mysqlDataSource.query('SELECT 1');
        this.logger.log('✅ MySQL数据库连接成功');
      } else {
        this.logger.warn('⚠️ MySQL数据库未初始化');
      }
    } catch (error) {
      this.logger.error('❌ MySQL数据库连接失败', error.message);
    }

    // 检查PostgreSQL连接状态
    try {
      if (this.postgresDataSource.isInitialized) {
        await this.postgresDataSource.query('SELECT 1');
        this.logger.log('✅ PostgreSQL数据库连接成功');
      } else {
        this.logger.warn('⚠️ PostgreSQL数据库未初始化');
      }
    } catch (error) {
      this.logger.error('❌ PostgreSQL数据库连接失败', error.message);
    }

    // 检查Redis连接状态
    try {
      await this.redis.ping();
      this.logger.log('✅ Redis连接成功');
    } catch (error) {
      this.logger.error('❌ Redis连接失败', error.message);
    }

    // 显示配置信息
    const port = this.configService.get('PORT', 10001);
    const nodeEnv = this.configService.get('NODE_ENV', 'development');
    
    this.logger.log(`🌍 运行环境: ${nodeEnv}`);
    this.logger.log(`🔧 配置模块已加载`);
    this.logger.log(`📝 日志模块已加载`);
    this.logger.log(`🏥 健康检查模块已加载`);
    this.logger.log(`🎯 应用启动完成，监听端口: ${port}`);
  }
}
