import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  Logger,
  ParseUUIDPipe,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { CrawlTaskService, PaginationResult, TaskStats, TaskControlResult } from './crawl-task.service';
import {
  CreateCrawlTaskDto,
  UpdateCrawlTaskDto,
  QueryCrawlTaskDto,
} from './dto';
import { CrawlTask } from '../../database/entities/crawl-task.entity';
import { CrawlerIntegrationService } from './crawler-integration.service';
import { DataProcessorService } from './data-processor.service';

@ApiTags('爬取任务管理')
@Controller('crawl-task')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class CrawlTaskController {
  private readonly logger = new Logger(CrawlTaskController.name);

  constructor(
    private readonly crawlTaskService: CrawlTaskService,
    private readonly crawlerIntegrationService: CrawlerIntegrationService,
    private readonly dataProcessorService: DataProcessorService,
  ) {}

  @Post()
  @ApiOperation({ summary: '创建爬取任务', description: '创建新的爬取任务' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '任务创建成功',
    type: CrawlTask,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: '请求参数错误',
  })
  @ApiBody({ type: CreateCrawlTaskDto })
  async create(@Body() createTaskDto: CreateCrawlTaskDto): Promise<CrawlTask> {
    this.logger.log(`创建爬取任务请求: ${createTaskDto.task_name}`);
    return await this.crawlTaskService.create(createTaskDto);
  }

  @Get()
  @ApiOperation({ summary: '获取爬取任务列表', description: '分页查询爬取任务列表，支持多种筛选条件' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/CrawlTask' },
        },
        total: { type: 'number', description: '总记录数' },
        page: { type: 'number', description: '当前页码' },
        limit: { type: 'number', description: '每页记录数' },
        totalPages: { type: 'number', description: '总页数' },
        hasNext: { type: 'boolean', description: '是否有下一页' },
        hasPrev: { type: 'boolean', description: '是否有上一页' },
      },
    },
  })
  async findAll(@Query() queryDto: QueryCrawlTaskDto): Promise<PaginationResult<CrawlTask>> {
    this.logger.log(`查询爬取任务列表: 页码=${queryDto.page}, 每页=${queryDto.limit}`);
    return await this.crawlTaskService.findAll(queryDto);
  }

  @Get('stats')
  @ApiOperation({ summary: '获取任务统计信息', description: '获取爬取任务的各种统计数据' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '统计信息获取成功',
    schema: {
      type: 'object',
      properties: {
        totalCount: { type: 'number', description: '总任务数' },
        statusStats: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              status: { type: 'string' },
              count: { type: 'number' },
              percentage: { type: 'number' },
            },
          },
        },
        typeStats: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string' },
              count: { type: 'number' },
              percentage: { type: 'number' },
            },
          },
        },
        priorityStats: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              priority: { type: 'string' },
              count: { type: 'number' },
              percentage: { type: 'number' },
            },
          },
        },
        runningCount: { type: 'number', description: '运行中任务数量' },
        completedCount: { type: 'number', description: '已完成任务数量' },
        failedCount: { type: 'number', description: '失败任务数量' },
        avgExecutionTime: { type: 'number', description: '平均执行时间（分钟）' },
        successRate: { type: 'number', description: '成功率（百分比）' },
      },
    },
  })
  async getStats(): Promise<TaskStats> {
    this.logger.log('获取爬取任务统计信息');
    return await this.crawlTaskService.getStats();
  }

  @Get('pending')
  @ApiOperation({ summary: '获取待执行任务', description: '获取待执行的爬取任务列表' })
  @ApiQuery({ name: 'limit', description: '返回结果数量限制', required: false, type: Number })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: [CrawlTask],
  })
  async getPendingTasks(@Query('limit') limit?: number): Promise<CrawlTask[]> {
    this.logger.log('获取待执行任务');
    return await this.crawlTaskService.getPendingTasks(limit);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取爬取任务详情', description: '根据ID获取爬取任务详细信息' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: CrawlTask,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<CrawlTask> {
    this.logger.log(`查询爬取任务详情: ${id}`);
    return await this.crawlTaskService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新爬取任务', description: '根据ID更新爬取任务信息' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '更新成功',
    type: CrawlTask,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: '请求参数错误',
  })
  @ApiBody({ type: UpdateCrawlTaskDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateCrawlTaskDto,
  ): Promise<CrawlTask> {
    this.logger.log(`更新爬取任务: ${id}`);
    return await this.crawlTaskService.update(id, updateTaskDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除爬取任务', description: '根据ID删除爬取任务' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: '删除成功',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: '运行中的任务不能删除',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    this.logger.log(`删除爬取任务: ${id}`);
    await this.crawlTaskService.remove(id);
  }

  // ==================== 任务控制接口 ====================

  @Post(':id/start')
  @ApiOperation({ summary: '启动爬取任务', description: '启动指定的爬取任务' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        executor: { type: 'string', description: '执行者标识', example: 'crawler-service-01' },
      },
    },
    required: false,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '任务控制操作结果',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', description: '操作是否成功' },
        message: { type: 'string', description: '操作结果消息' },
        task: { $ref: '#/components/schemas/CrawlTask', description: '任务信息' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  async startTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('executor') executor?: string,
  ): Promise<TaskControlResult> {
    this.logger.log(`启动爬取任务: ${id}`);
    return await this.crawlTaskService.startTask(id, executor);
  }

  @Post(':id/stop')
  @ApiOperation({ summary: '停止爬取任务', description: '停止指定的爬取任务' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '任务控制操作结果',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', description: '操作是否成功' },
        message: { type: 'string', description: '操作结果消息' },
        task: { $ref: '#/components/schemas/CrawlTask', description: '任务信息' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  async stopTask(@Param('id', ParseUUIDPipe) id: string): Promise<TaskControlResult> {
    this.logger.log(`停止爬取任务: ${id}`);
    return await this.crawlTaskService.stopTask(id);
  }

  @Post(':id/pause')
  @ApiOperation({ summary: '暂停爬取任务', description: '暂停指定的爬取任务' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '任务控制操作结果',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  async pauseTask(@Param('id', ParseUUIDPipe) id: string): Promise<TaskControlResult> {
    this.logger.log(`暂停爬取任务: ${id}`);
    return await this.crawlTaskService.pauseTask(id);
  }

  @Post(':id/resume')
  @ApiOperation({ summary: '恢复爬取任务', description: '恢复指定的爬取任务' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '任务控制操作结果',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  async resumeTask(@Param('id', ParseUUIDPipe) id: string): Promise<TaskControlResult> {
    this.logger.log(`恢复爬取任务: ${id}`);
    return await this.crawlTaskService.resumeTask(id);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: '标记任务完成', description: '标记指定任务为完成状态' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        result: { type: 'object', description: '任务执行结果' },
      },
    },
    required: false,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '任务控制操作结果',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  async completeTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('result') result?: any,
  ): Promise<TaskControlResult> {
    this.logger.log(`标记任务完成: ${id}`);
    return await this.crawlTaskService.completeTask(id, result);
  }

  @Post(':id/fail')
  @ApiOperation({ summary: '标记任务失败', description: '标记指定任务为失败状态' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        errorMessage: { type: 'string', description: '错误信息', example: '网络连接超时' },
      },
      required: ['errorMessage'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '任务控制操作结果',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  async failTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('errorMessage') errorMessage: string,
  ): Promise<TaskControlResult> {
    this.logger.log(`标记任务失败: ${id}, 错误: ${errorMessage}`);
    return await this.crawlTaskService.failTask(id, errorMessage);
  }

  @Patch(':id/progress')
  @ApiOperation({ summary: '更新任务进度', description: '更新指定任务的执行进度' })
  @ApiParam({ name: 'id', description: '任务ID', type: 'string' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        progress: { 
          type: 'object', 
          description: '进度信息',
          example: {
            current: 50,
            total: 100,
            percentage: 50,
            message: '正在处理第50个项目',
            details: {
              processed: 50,
              failed: 2,
              skipped: 3
            }
          }
        },
      },
      required: ['progress'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '进度更新成功',
    type: CrawlTask,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '任务不存在',
  })
  async updateProgress(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('progress') progress: any,
  ): Promise<CrawlTask> {
    this.logger.log(`更新任务进度: ${id}`);
    return await this.crawlTaskService.updateProgress(id, progress);
  }

  // 新增的爬虫集成端点

  @Post('quick-crawl')
  @ApiOperation({ summary: '快速爬取达人数据', description: '快速爬取指定平台的达人数据' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        platform: { 
          type: 'string', 
          enum: ['DOUYIN', 'XIAOHONGSHU', 'KUAISHOU', 'BILIBILI'],
          description: '平台类型' 
        },
        keywords: { 
          type: 'array', 
          items: { type: 'string' },
          description: '关键词列表',
          example: ['美妆', '时尚']
        },
        user_ids: { 
          type: 'array', 
          items: { type: 'string' },
          description: '用户ID列表',
          example: ['user123', 'user456']
        },
        hashtags: { 
          type: 'array', 
          items: { type: 'string' },
          description: '话题标签列表',
          example: ['#美妆', '#时尚']
        },
        max_results: { 
          type: 'number', 
          description: '最大结果数量',
          example: 100
        },
      },
      required: ['platform'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '快速爬取任务创建成功',
    schema: {
      type: 'object',
      properties: {
        local_task_id: { type: 'string', description: '本地任务ID' },
        crawler_task_id: { type: 'string', description: '爬虫任务ID' },
        status: { type: 'string', description: '任务状态' },
      },
    },
  })
  async quickCrawl(@Body() params: {
    platform: 'DOUYIN' | 'XIAOHONGSHU' | 'KUAISHOU' | 'BILIBILI';
    keywords?: string[];
    user_ids?: string[];
    hashtags?: string[];
    max_results?: number;
  }) {
    return this.crawlerIntegrationService.quickCrawlInfluencers(params);
  }

  @Post('process-data')
  @ApiOperation({ summary: '处理爬取数据', description: '根据达人ID处理爬取到的达人数据' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        influencer_id: { type: 'string', description: '达人ID' },
        process_type: { 
          type: 'string', 
          description: '处理类型',
          default: 'standard'
        },
      },
      required: ['influencer_id'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '数据处理任务创建成功',
    schema: {
      type: 'object',
      properties: {
        local_task_id: { type: 'string', description: '本地任务ID' },
        crawler_task_id: { type: 'string', description: '爬虫任务ID' },
        status: { type: 'string', description: '任务状态' },
      },
    },
  })
  async processData(@Body() params: {
    influencer_id: string;
    process_type?: string;
  }) {
    return this.crawlerIntegrationService.processInfluencerData(params);
  }

  @Post('sync-status')
  @ApiOperation({ summary: '同步任务状态', description: '手动同步所有运行中任务的状态' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '状态同步完成',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', description: '操作结果消息' },
      },
    },
  })
  async syncTaskStatus() {
    await this.crawlerIntegrationService.syncTaskStatus();
    return { message: '任务状态同步完成' };
  }

  @Get('crawler/stats')
  @ApiOperation({ summary: '获取爬虫系统统计', description: '获取爬虫工具的系统统计信息' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '统计信息获取成功',
    schema: {
      type: 'object',
      properties: {
        active_tasks: { type: 'number', description: '活跃任务数' },
        completed_tasks: { type: 'number', description: '已完成任务数' },
        failed_tasks: { type: 'number', description: '失败任务数' },
        system_load: { type: 'number', description: '系统负载' },
        memory_usage: { type: 'number', description: '内存使用率' },
        uptime: { type: 'number', description: '运行时间（秒）' },
      },
    },
  })
  async getCrawlerStats() {
    return this.crawlerIntegrationService.getCrawlerSystemStats();
  }

  @Get('crawler/health')
  @ApiOperation({ summary: '检查爬虫健康状态', description: '检查爬虫工具的健康状态' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '健康检查成功',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', description: '健康状态' },
        timestamp: { type: 'string', description: '检查时间' },
        details: { type: 'object', description: '详细信息' },
      },
    },
  })
  async checkCrawlerHealth() {
    return this.crawlerIntegrationService.checkCrawlerHealth();
  }
}