import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsArray,
  IsDateString,
  Min,
  Max,
} from 'class-validator';
import {
  PlatformType,
  GenderType,
  AuthorTypeEnum,
  AccountStatusEnum,
} from '../../../database/entities/influencer-current.entity';

export class QueryInfluencerCurrentDto {
  @ApiProperty({ required: false, description: '搜索关键词' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ required: false, description: '平台' })
  @IsOptional()
  @IsString()
  platform?: string;

  @ApiProperty({ required: false, description: '页码' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ required: false, description: '每页数量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 20;

  @ApiProperty({ required: false, description: '排序字段' })
  @IsOptional()
  @IsString()
  sort_by?: string = 'created_at';

  @ApiProperty({ required: false, description: '排序方向' })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sort_order?: 'ASC' | 'DESC' = 'DESC';

  // 兼容旧参数
  @ApiProperty({ required: false, description: '搜索关键词（旧）' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, description: '平台（旧）' })
  @IsOptional()
  @IsString()
  main_platform?: string;

  @ApiProperty({ required: false, description: '性别', enum: GenderType })
  @IsOptional()
  @IsEnum(GenderType)
  gender?: GenderType;

  @ApiProperty({ required: false, description: '城市' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ required: false, description: '省份' })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiProperty({ required: false, description: '达人类型', enum: AuthorTypeEnum })
  @IsOptional()
  @IsEnum(AuthorTypeEnum)
  author_type?: AuthorTypeEnum;

  @ApiProperty({ required: false, description: '账号状态', enum: AccountStatusEnum })
  @IsOptional()
  @IsEnum(AccountStatusEnum)
  account_status?: AccountStatusEnum;

  @ApiProperty({ required: false, description: '最小粉丝数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_follower?: number;

  @ApiProperty({ required: false, description: '最大粉丝数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_follower?: number;

  @ApiProperty({ required: false, description: '最小互动率' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_interact_rate?: number;

  @ApiProperty({ required: false, description: '最大互动率' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_interact_rate?: number;

  @ApiProperty({ required: false, description: '最小星图指数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_star_index?: number;

  @ApiProperty({ required: false, description: '最大星图指数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_star_index?: number;

  @ApiProperty({ required: false, description: '最小1-20秒报价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_price_1_20?: number;

  @ApiProperty({ required: false, description: '最大1-20秒报价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_price_1_20?: number;

  @ApiProperty({ required: false, description: '是否开通电商功能' })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  e_commerce_enable?: boolean;

  @ApiProperty({ required: false, description: '是否优质达人' })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  is_excellent_author?: boolean;

  @ApiProperty({ required: false, description: '是否黑马达人' })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  is_black_horse_author?: boolean;

  @ApiProperty({ required: false, description: '是否共创达人' })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  is_cocreate_author?: boolean;

  @ApiProperty({ required: false, description: '内容主题', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  content_themes?: string[];

  @ApiProperty({ required: false, description: '达人电商等级' })
  @IsOptional()
  @IsString()
  author_ecom_level?: string;

  @ApiProperty({ required: false, description: '最小达人等级' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_author_level?: number;

  @ApiProperty({ required: false, description: '最大达人等级' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_author_level?: number;

  @ApiProperty({ required: false, description: '创建时间开始' })
  @IsOptional()
  @IsDateString()
  created_at_start?: string;

  @ApiProperty({ required: false, description: '创建时间结束' })
  @IsOptional()
  @IsDateString()
  created_at_end?: string;

  @ApiProperty({ required: false, description: '更新时间开始' })
  @IsOptional()
  @IsDateString()
  updated_at_start?: string;

  @ApiProperty({ required: false, description: '更新时间结束' })
  @IsOptional()
  @IsDateString()
  updated_at_end?: string;
}