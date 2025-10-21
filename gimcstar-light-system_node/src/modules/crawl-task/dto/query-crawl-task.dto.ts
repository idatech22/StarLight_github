import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsNumber, IsDateString, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { TaskStatus, TaskType, TaskPriority } from '../../../database/entities/crawl-task.entity';

export class QueryCrawlTaskDto {
  @ApiPropertyOptional({ description: '页码', example: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', example: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({ description: '搜索关键词（任务名称）', example: '抖音达人' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ 
    description: '任务状态', 
    enum: TaskStatus,
    example: TaskStatus.RUNNING 
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ 
    description: '任务类型', 
    enum: TaskType,
    example: TaskType.INFLUENCER_CRAWL 
  })
  @IsOptional()
  @IsEnum(TaskType)
  task_type?: TaskType;

  @ApiPropertyOptional({ 
    description: '任务优先级', 
    enum: TaskPriority,
    example: TaskPriority.HIGH 
  })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({ description: '执行者', example: 'crawler-service-01' })
  @IsOptional()
  @IsString()
  executor?: string;

  @ApiPropertyOptional({ description: '创建者', example: 'admin' })
  @IsOptional()
  @IsString()
  created_by?: string;

  @ApiPropertyOptional({ 
    description: '创建时间开始', 
    example: '2024-01-01T00:00:00Z',
    type: String 
  })
  @IsOptional()
  @IsDateString()
  created_at_start?: string;

  @ApiPropertyOptional({ 
    description: '创建时间结束', 
    example: '2024-12-31T23:59:59Z',
    type: String 
  })
  @IsOptional()
  @IsDateString()
  created_at_end?: string;

  @ApiPropertyOptional({ 
    description: '开始时间开始', 
    example: '2024-01-01T00:00:00Z',
    type: String 
  })
  @IsOptional()
  @IsDateString()
  started_at_start?: string;

  @ApiPropertyOptional({ 
    description: '开始时间结束', 
    example: '2024-12-31T23:59:59Z',
    type: String 
  })
  @IsOptional()
  @IsDateString()
  started_at_end?: string;

  @ApiPropertyOptional({ 
    description: '完成时间开始', 
    example: '2024-01-01T00:00:00Z',
    type: String 
  })
  @IsOptional()
  @IsDateString()
  completed_at_start?: string;

  @ApiPropertyOptional({ 
    description: '完成时间结束', 
    example: '2024-12-31T23:59:59Z',
    type: String 
  })
  @IsOptional()
  @IsDateString()
  completed_at_end?: string;

  @ApiPropertyOptional({ 
    description: '排序字段', 
    example: 'created_at',
    enum: ['created_at', 'updated_at', 'started_at', 'completed_at', 'priority', 'task_name']
  })
  @IsOptional()
  @IsString()
  sort_by?: string = 'created_at';

  @ApiPropertyOptional({ 
    description: '排序方向', 
    example: 'DESC',
    enum: ['ASC', 'DESC']
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.toUpperCase())
  sort_order?: 'ASC' | 'DESC' = 'DESC';
}