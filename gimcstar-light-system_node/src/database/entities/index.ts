// 用户相关实体
import { UserAuth } from './user-auth.entity';
import { UserProfile } from './user-profile.entity';

// 权限相关实体
import { Permission } from './permission.entity';
import { Role } from './role.entity';

// 关联关系实体
import { RolePermission } from './role-permission.entity';
import { UserRole } from './user-role.entity';

// 标签相关实体
import { Tag } from './tag.entity';

// SQLBot配置实体
import { SqlbotConfig } from '../../modules/sqlbot/entities/sqlbot-config.entity';

// 达人数据实体
import { InfluencerAuthor } from './influencer-author.entity';
import { InfluencerCurrent } from './influencer-current.entity';
import { RawIngest } from './raw-ingest.entity';
import { CrawlTask } from './crawl-task.entity';

// 导出所有实体
export * from './influencer-author.entity';
export * from './influencer-current.entity';
export * from './raw-ingest.entity';
export * from './crawl-task.entity';
export * from './permission.entity';
export * from './role-permission.entity';
export * from './role.entity';
export * from './tag.entity';
export * from './user-auth.entity';
export * from './user-profile.entity';
export * from './user-role.entity';
export * from '../../modules/sqlbot/entities/sqlbot-config.entity';

// 实体数组，用于TypeORM配置
export const RBAC_ENTITIES = [
  UserAuth,
  UserProfile,
  Permission,
  Role,
  RolePermission,
  UserRole,
  Tag,
  InfluencerAuthor,
  InfluencerCurrent,
  RawIngest,
  CrawlTask,
  SqlbotConfig,
];