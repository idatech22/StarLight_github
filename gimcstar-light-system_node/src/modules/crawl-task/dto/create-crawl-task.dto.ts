import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsNumber, IsObject, Min, Max } from 'class-validator';
import { TaskType, TaskPriority } from '../../../database/entities/crawl-task.entity';

export class CreateCrawlTaskDto {
  @ApiProperty({ description: '任务名称', example: '抖音达人数据爬取' })
  @IsString()
  task_name: string;

  @ApiProperty({ 
    description: '任务类型', 
    enum: TaskType,
    example: TaskType.INFLUENCER_CRAWL 
  })
  @IsEnum(TaskType)
  task_type: TaskType;

  @ApiPropertyOptional({ description: '任务描述', example: '爬取抖音平台的达人基础信息和粉丝数据' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ 
    description: '任务优先级', 
    enum: TaskPriority,
    example: TaskPriority.NORMAL,
    default: TaskPriority.NORMAL 
  })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({ 
    description: '任务配置参数',
    example: {
      platform: 'douyin',
      star_id: '7425618843545894921',
      batch_size: 100,
      delay_ms: 1000,
      max_retries: 3,
      target_urls: ['https://example.com/api/users'],
      filters: {
        min_followers: 10000,
        content_types: ['video', 'live']
      }
    }
  })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiPropertyOptional({ 
    description: '预期完成时间（分钟）', 
    example: 60,
    minimum: 1,
    maximum: 10080 
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10080) // 最大7天
  expected_duration_minutes?: number;

  @ApiPropertyOptional({ description: '任务执行者', example: 'crawler-service-01' })
  @IsOptional()
  @IsString()
  executor?: string;

  @ApiPropertyOptional({ description: '创建者', example: 'admin' })
  @IsOptional()
  @IsString()
  created_by?: string;

  @ApiPropertyOptional({ description: '外部任务ID（爬虫工具任务ID）', example: 'crawler-task-123' })
  @IsOptional()
  @IsString()
  external_task_id?: string;
}