import { IsOptional, IsString, IsNumber, IsInt, Min, Max, IsArray, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class QueryInfluencerDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number = 20;

  @ApiPropertyOptional({ description: '搜索关键词（昵称）' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: '城市' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: '省份' })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional({ description: '达人类型(1=个人,3=机构)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  author_type?: number;

  @ApiPropertyOptional({ description: '性别(1=男,2=女)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2)
  gender?: number;

  @ApiPropertyOptional({ description: '最小粉丝数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_follower?: number;

  @ApiPropertyOptional({ description: '最大粉丝数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_follower?: number;

  @ApiPropertyOptional({ description: '最小星图指数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  min_star_index?: number;

  @ApiPropertyOptional({ description: '最大星图指数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  max_star_index?: number;

  @ApiPropertyOptional({ description: '最小1-20秒报价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_price_1_20?: number;

  @ApiPropertyOptional({ description: '最大1-20秒报价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_price_1_20?: number;

  @ApiPropertyOptional({ description: '最小20-60秒报价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_price_20_60?: number;

  @ApiPropertyOptional({ description: '最大20-60秒报价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_price_20_60?: number;

  @ApiPropertyOptional({ description: '最小60秒以上报价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_price_60?: number;

  @ApiPropertyOptional({ description: '最大60秒以上报价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_price_60?: number;

  @ApiPropertyOptional({ description: '是否开通电商功能(0=否,1=是)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  e_commerce_enable?: number;

  @ApiPropertyOptional({ description: '是否优质达人(0=否,1=是)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  is_excellenct_author?: number;

  @ApiPropertyOptional({ description: '是否黑马达人(0=否,1=是)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  is_black_horse_author?: number;

  @ApiPropertyOptional({ description: '是否共创达人(0=否,1=是)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  is_cocreate_author?: number;

  @ApiPropertyOptional({ description: '是否CPM项目达人(0=否,1=是)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  is_cpm_project_author?: number;

  @ApiPropertyOptional({ description: '是否短剧达人(0=否,1=是)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  is_short_drama?: number;

  @ApiPropertyOptional({ description: '标签ID列表', type: [Number] })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @Transform(({ value, key, obj }) => {
    // 处理前端发送的 tag_ids[] 格式
    console.log('Transform tag_ids:', { value, key, obj });
    
    // 如果是 tag_ids[] 格式，直接处理
    if (key === 'tag_ids[]') {
      if (typeof value === 'string') {
        return value.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
      }
      if (Array.isArray(value)) {
        return value.map(id => parseInt(id)).filter(id => !isNaN(id));
      }
      return [parseInt(value)].filter(id => !isNaN(id));
    }
    
    // 如果是 tag_ids 格式，但值为空字符串，检查是否有 tag_ids[] 数据
    if (key === 'tag_ids') {
      // 如果 tag_ids 为空字符串，但存在 tag_ids[] 数据，则使用 tag_ids[] 的数据
      if ((value === '' || value === undefined || value === null) && obj['tag_ids[]']) {
        const tagIdsArray = obj['tag_ids[]'];
        if (Array.isArray(tagIdsArray)) {
          return tagIdsArray.map(id => parseInt(id)).filter(id => !isNaN(id));
        }
        if (typeof tagIdsArray === 'string') {
          return tagIdsArray.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        }
        return [parseInt(tagIdsArray)].filter(id => !isNaN(id));
      }
      
      // 处理正常的 tag_ids 值
      if (typeof value === 'string' && value !== '') {
        return value.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
      }
      if (Array.isArray(value)) {
        return value.map(id => parseInt(id)).filter(id => !isNaN(id));
      }
    }
    
    return Array.isArray(value) ? value.map(id => parseInt(id)).filter(id => !isNaN(id)) : [];
  })
  tag_ids?: number[];

  // 添加对 tag_ids[] 格式的支持
  @ApiPropertyOptional({ description: '标签ID列表（数组格式）', type: [Number] })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    }
    if (Array.isArray(value)) {
      return value.map(id => parseInt(id)).filter(id => !isNaN(id));
    }
    return [parseInt(value)].filter(id => !isNaN(id));
  })
  'tag_ids[]'?: number[];

  @ApiPropertyOptional({ description: '排序字段', default: 'created_at' })
  @IsOptional()
  @IsString()
  sort_by?: string = 'created_at';

  @ApiPropertyOptional({ description: '排序方向', enum: SortOrder, default: SortOrder.DESC })
  @IsOptional()
  @IsEnum(SortOrder)
  sort_order?: SortOrder = SortOrder.DESC;

  @ApiPropertyOptional({ description: '开始日期(YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  start_date?: string;

  @ApiPropertyOptional({ description: '结束日期(YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  end_date?: string;
}