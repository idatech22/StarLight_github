import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsArray,
  IsObject,
  IsDateString,
  Min,
  Max,
  IsUUID,
} from 'class-validator';
import {
  PlatformType,
  GenderType,
  AuthorTypeEnum,
  AccountStatusEnum,
} from '../../../database/entities/influencer-current.entity';

export class CreateInfluencerCurrentDto {
  @ApiProperty({ description: '标准化姓名' })
  @IsString()
  canonical_name: string;

  @ApiProperty({ description: '姓名来源' })
  @IsString()
  canonical_name_source: string;

  @ApiPropertyOptional({ description: '星图ID（用于创建source_account关联）', example: '7425618843545894921' })
  @IsOptional()
  @IsString()
  star_id?: string;

  @ApiPropertyOptional({ description: '标准化头像' })
  @IsOptional()
  @IsString()
  canonical_avatar?: string;

  @ApiPropertyOptional({ description: '头像来源' })
  @IsOptional()
  @IsString()
  canonical_avatar_source?: string;

  @ApiPropertyOptional({ description: '主要平台', enum: PlatformType })
  @IsOptional()
  @IsEnum(PlatformType)
  main_platform?: PlatformType;

  @ApiPropertyOptional({ description: '性别', enum: GenderType, default: GenderType.UNKNOWN })
  @IsOptional()
  @IsEnum(GenderType)
  gender?: GenderType;

  @ApiPropertyOptional({ description: '性别来源' })
  @IsOptional()
  @IsString()
  gender_source?: string;

  @ApiPropertyOptional({ description: '城市' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: '城市来源' })
  @IsOptional()
  @IsString()
  city_source?: string;

  @ApiPropertyOptional({ description: '省份' })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional({ description: '省份来源' })
  @IsOptional()
  @IsString()
  province_source?: string;

  @ApiPropertyOptional({ description: '达人类型', enum: AuthorTypeEnum, default: AuthorTypeEnum.INDIVIDUAL })
  @IsOptional()
  @IsEnum(AuthorTypeEnum)
  author_type?: AuthorTypeEnum;

  @ApiPropertyOptional({ description: '达人类型来源' })
  @IsOptional()
  @IsString()
  author_type_source?: string;

  @ApiPropertyOptional({ description: '账号状态', enum: AccountStatusEnum, default: AccountStatusEnum.ACTIVE })
  @IsOptional()
  @IsEnum(AccountStatusEnum)
  account_status?: AccountStatusEnum;

  @ApiPropertyOptional({ description: '达人等级', minimum: 0, maximum: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  author_level?: number;

  // 粉丝相关指标
  @ApiPropertyOptional({ description: '粉丝数', minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  follower?: number;

  @ApiPropertyOptional({ description: '粉丝数来源' })
  @IsOptional()
  @IsString()
  follower_source?: string;

  @ApiPropertyOptional({ description: '15天粉丝增长数' })
  @IsOptional()
  @IsNumber()
  fans_increment_within_15d?: number;

  @ApiPropertyOptional({ description: '30天粉丝增长数' })
  @IsOptional()
  @IsNumber()
  fans_increment_within_30d?: number;

  @ApiPropertyOptional({ description: '15天粉丝增长率' })
  @IsOptional()
  @IsNumber()
  fans_increment_rate_within_15d?: number;

  // 互动相关指标
  @ApiPropertyOptional({ description: '30天互动率' })
  @IsOptional()
  @IsNumber()
  interact_rate_within_30d?: number;

  @ApiPropertyOptional({ description: '30天互动中位数' })
  @IsOptional()
  @IsNumber()
  interaction_median_30d?: number;

  @ApiPropertyOptional({ description: '30天播放完成率' })
  @IsOptional()
  @IsNumber()
  play_over_rate_within_30d?: number;

  @ApiPropertyOptional({ description: '30天播放量中位数' })
  @IsOptional()
  @IsNumber()
  vv_median_30d?: number;

  // 星图相关指标
  @ApiPropertyOptional({ description: '30天内星图视频数量' })
  @IsOptional()
  @IsNumber()
  star_item_count_within_30d?: number;

  @ApiPropertyOptional({ description: '90天星图视频总数' })
  @IsOptional()
  @IsNumber()
  star_video_cnt_90d?: number;

  @ApiPropertyOptional({ description: '90天星图视频互动率' })
  @IsOptional()
  @IsNumber()
  star_video_interact_rate_90d?: number;

  @ApiPropertyOptional({ description: '90天星图视频完播率' })
  @IsOptional()
  @IsNumber()
  star_video_finish_vv_rate_90d?: number;

  @ApiPropertyOptional({ description: '90天星图视频播放中位数' })
  @IsOptional()
  @IsNumber()
  star_video_median_vv_90d?: number;

  // 内容和标签
  @ApiPropertyOptional({ description: '180天内容主题标签', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  content_theme_labels_180d?: string[];

  @ApiPropertyOptional({ description: '标签关系' })
  @IsOptional()
  @IsObject()
  tags_relation?: any;

  // 报价信息
  @ApiPropertyOptional({ description: '1-20秒视频报价' })
  @IsOptional()
  @IsNumber()
  price_1_20?: number;

  @ApiPropertyOptional({ description: '20-60秒视频报价' })
  @IsOptional()
  @IsNumber()
  price_20_60?: number;

  @ApiPropertyOptional({ description: '60秒以上视频报价' })
  @IsOptional()
  @IsNumber()
  price_60?: number;

  @ApiPropertyOptional({ description: '指派任务价格列表' })
  @IsOptional()
  @IsString()
  assign_task_price_list?: string;

  // 预期指标
  @ApiPropertyOptional({ description: '预期播放量' })
  @IsOptional()
  @IsNumber()
  expected_play_num?: number;

  @ApiPropertyOptional({ description: '预期自然播放量' })
  @IsOptional()
  @IsNumber()
  expected_natural_play_num?: number;

  @ApiPropertyOptional({ description: '星图指数' })
  @IsOptional()
  @IsNumber()
  star_index?: number;

  // 电商相关
  @ApiPropertyOptional({ description: '是否开通电商功能' })
  @IsOptional()
  @IsBoolean()
  e_commerce_enable?: boolean;

  @ApiPropertyOptional({ description: '电商等级' })
  @IsOptional()
  @IsString()
  author_ecom_level?: string;

  @ApiPropertyOptional({ description: '30天GMV范围' })
  @IsOptional()
  @IsString()
  ecom_gmv_30d_range?: string;

  // 达人特征标识
  @ApiPropertyOptional({ description: '是否优质达人' })
  @IsOptional()
  @IsBoolean()
  is_excellent_author?: boolean;

  @ApiPropertyOptional({ description: '星图优质达人' })
  @IsOptional()
  @IsBoolean()
  star_excellent_author?: boolean;

  @ApiPropertyOptional({ description: '是否黑马达人' })
  @IsOptional()
  @IsBoolean()
  is_black_horse_author?: boolean;

  @ApiPropertyOptional({ description: '是否共创达人' })
  @IsOptional()
  @IsBoolean()
  is_cocreate_author?: boolean;

  // 视频数据
  @ApiPropertyOptional({ description: '最近10个视频数据' })
  @IsOptional()
  @IsObject()
  last_10_items?: any;

  @ApiPropertyOptional({ description: '热门视频数据' })
  @IsOptional()
  @IsObject()
  items?: any;

  @ApiPropertyOptional({ description: '任务信息' })
  @IsOptional()
  @IsObject()
  task_infos?: any;

  // 元数据
  @ApiPropertyOptional({ description: 'Embedding版本' })
  @IsOptional()
  @IsString()
  embedding_version?: string;

  @ApiPropertyOptional({ description: 'Embedding ID' })
  @IsOptional()
  @IsUUID()
  embedding_id?: string;

  @ApiPropertyOptional({ description: '数据质量信息' })
  @IsOptional()
  @IsObject()
  data_quality?: any;

  @ApiPropertyOptional({ description: '最后见到时间' })
  @IsOptional()
  @IsDateString()
  last_seen_at?: Date;

  @ApiPropertyOptional({ description: '最后摄取ID' })
  @IsOptional()
  @IsUUID()
  last_ingest_id?: string;
}