import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CrawlTask, TaskStatus, TaskType, TaskPriority } from '../../database/entities/crawl-task.entity';
import { CrawlerClientService } from './crawler-client.service';
import {
  CreateCrawlTaskDto,
  UpdateCrawlTaskDto,
  QueryCrawlTaskDto,
} from './dto';

export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface TaskStats {
  totalCount: number;
  statusStats: Array<{ status: string; count: number; percentage: number }>;
  typeStats: Array<{ type: string; count: number; percentage: number }>;
  priorityStats: Array<{ priority: string; count: number; percentage: number }>;
  runningCount: number;
  completedCount: number;
  failedCount: number;
  avgExecutionTime: number; // 平均执行时间（分钟）
  successRate: number; // 成功率
}

export interface TaskControlResult {
  success: boolean;
  message: string;
  task?: CrawlTask;
}

@Injectable()
export class CrawlTaskService {
  private readonly logger = new Logger(CrawlTaskService.name);

  constructor(
    @InjectRepository(CrawlTask, 'postgres')
    private readonly taskRepository: Repository<CrawlTask>,
    private readonly crawlerClientService: CrawlerClientService,
  ) {}

  /**
   * 创建爬取任务
   */
  async create(createDto: CreateCrawlTaskDto): Promise<CrawlTask> {
    try {
      const task = this.taskRepository.create({
        ...createDto,
        priority: createDto.priority || TaskPriority.NORMAL,
        status: TaskStatus.PENDING,
      });

      // 如果设置了预期完成时间，计算预期完成时间戳
      if (createDto.expected_duration_minutes) {
        task.expected_completion_at = new Date(
          Date.now() + createDto.expected_duration_minutes * 60 * 1000
        );
      }

      const savedTask = await this.taskRepository.save(task);
      
      this.logger.log(`创建爬取任务成功: ${savedTask.task_name} (ID: ${savedTask.task_id})`);
      return savedTask;
    } catch (error) {
      this.logger.error('创建爬取任务失败:', error);
      throw new BadRequestException('创建爬取任务失败');
    }
  }

  /**
   * 分页查询爬取任务
   */
  async findAll(queryDto: QueryCrawlTaskDto): Promise<PaginationResult<CrawlTask>> {
    try {
      const { page = 1, limit = 20, sort_by = 'created_at', sort_order = 'DESC' } = queryDto;
      
      const queryBuilder = this.buildQueryBuilder(queryDto);
      
      // 添加排序
      queryBuilder.orderBy(`task.${sort_by}`, sort_order);
      
      // 分页
      const offset = (page - 1) * limit;
      queryBuilder.skip(offset).take(limit);
      
      const [data, total] = await queryBuilder.getManyAndCount();
      
      const totalPages = Math.ceil(total / limit);
      
      return {
        data,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      };
    } catch (error) {
      this.logger.error('查询爬取任务列表失败:', error);
      throw new BadRequestException('查询爬取任务列表失败');
    }
  }

  /**
   * 根据ID查询爬取任务
   */
  async findOne(id: string): Promise<CrawlTask> {
    try {
      const task = await this.taskRepository.findOne({
        where: { task_id: id },
      });
      
      if (!task) {
        throw new NotFoundException(`爬取任务不存在 (ID: ${id})`);
      }
      
      return task;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('查询爬取任务详情失败:', error);
      throw new BadRequestException('查询爬取任务详情失败');
    }
  }

  /**
   * 更新爬取任务
   */
  async update(id: string, updateDto: UpdateCrawlTaskDto): Promise<CrawlTask> {
    try {
      const task = await this.findOne(id);
      
      // 合并更新数据
      Object.assign(task, updateDto);
      
      const updatedTask = await this.taskRepository.save(task);
      
      this.logger.log(`更新爬取任务成功: ${updatedTask.task_name} (ID: ${id})`);
      return updatedTask;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('更新爬取任务失败:', error);
      throw new BadRequestException('更新爬取任务失败');
    }
  }

  /**
   * 删除爬取任务
   */
  async remove(id: string): Promise<void> {
    try {
      const task = await this.findOne(id);
      
      // 检查任务状态，运行中的任务不能删除
      if (task.status === TaskStatus.RUNNING) {
        throw new BadRequestException('运行中的任务不能删除，请先停止任务');
      }
      
      await this.taskRepository.remove(task);
      
      this.logger.log(`删除爬取任务成功: ${task.task_name} (ID: ${id})`);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error('删除爬取任务失败:', error);
      throw new BadRequestException('删除爬取任务失败');
    }
  }

  /**
   * 启动爬取任务
   */
  async startTask(id: string, executor?: string): Promise<TaskControlResult> {
    try {
      const task = await this.findOne(id);
      
      // 检查任务状态
      if (task.status === TaskStatus.RUNNING) {
        return {
          success: false,
          message: '任务已在运行中',
          task,
        };
      }
      
      if (task.status === TaskStatus.COMPLETED) {
        return {
          success: false,
          message: '任务已完成，无法重新启动',
          task,
        };
      }

      try {
        // 调用爬虫工具 API 创建并启动任务
        const crawlerTaskData = {
          task_name: task.task_name,
          task_type: task.task_type as any,
          priority: task.priority as any,
          description: task.description,
          config: task.config,
        };

        // 创建爬虫任务
        const crawlerTask = await this.crawlerClientService.createTask(crawlerTaskData);
        
        // 启动爬虫任务
        const startedCrawlerTask = await this.crawlerClientService.startTask(crawlerTask.task_id);
        
        // 更新本地任务状态
        task.status = TaskStatus.RUNNING;
        task.started_at = new Date();
        task.error_message = undefined;
        
        // 将爬虫工具的任务ID保存到配置中
        if (!task.config) {
          task.config = {};
        }
        task.config.crawler_task_id = crawlerTask.task_id;
        
        if (executor) {
          task.executor = executor;
        }
        
        const updatedTask = await this.taskRepository.save(task);
        
        this.logger.log(`启动爬取任务成功: ${task.task_name} (ID: ${id}, 爬虫任务ID: ${crawlerTask.task_id})`);
        
        return {
          success: true,
          message: '任务启动成功',
          task: updatedTask,
        };
      } catch (crawlerError) {
        // 如果爬虫 API 调用失败，更新任务状态为失败
        task.status = TaskStatus.FAILED;
        task.error_message = `爬虫服务调用失败: ${crawlerError.message}`;
        await this.taskRepository.save(task);
        
        this.logger.error(`启动爬虫任务失败 (${id}):`, crawlerError);
        
        return {
          success: false,
          message: `启动任务失败: ${crawlerError.message}`,
          task,
        };
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('启动爬取任务失败:', error);
      throw new BadRequestException('启动爬取任务失败');
    }
  }

  /**
   * 停止爬取任务
   */
  async stopTask(id: string): Promise<TaskControlResult> {
    try {
      const task = await this.findOne(id);
      
      // 检查任务状态
      if (task.status !== TaskStatus.RUNNING) {
        return {
          success: false,
          message: '任务未在运行中',
          task,
        };
      }

      try {
        // 如果有爬虫任务ID，调用爬虫工具 API 取消任务
        const crawlerTaskId = task.config?.crawler_task_id;
        if (crawlerTaskId) {
          await this.crawlerClientService.cancelTask(crawlerTaskId);
          this.logger.log(`成功取消爬虫任务: ${crawlerTaskId}`);
        }
      } catch (crawlerError) {
        const crawlerTaskId = task.config?.crawler_task_id;
        this.logger.warn(`取消爬虫任务失败 (${crawlerTaskId}):`, crawlerError);
        // 即使爬虫 API 调用失败，也继续更新本地任务状态
      }
      
      // 更新任务状态
      task.status = TaskStatus.CANCELLED;
      task.completed_at = new Date();
      
      const updatedTask = await this.taskRepository.save(task);
      
      this.logger.log(`停止爬取任务: ${task.task_name} (ID: ${id})`);
      
      return {
        success: true,
        message: '任务停止成功',
        task: updatedTask,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('停止爬取任务失败:', error);
      throw new BadRequestException('停止爬取任务失败');
    }
  }

  /**
   * 暂停爬取任务
   */
  async pauseTask(id: string): Promise<TaskControlResult> {
    try {
      const task = await this.findOne(id);
      
      // 检查任务状态
      if (task.status !== TaskStatus.RUNNING) {
        return {
          success: false,
          message: '只有运行中的任务才能暂停',
          task,
        };
      }
      
      // 更新任务状态
      task.status = TaskStatus.PAUSED;
      
      const updatedTask = await this.taskRepository.save(task);
      
      this.logger.log(`暂停爬取任务: ${task.task_name} (ID: ${id})`);
      
      return {
        success: true,
        message: '任务暂停成功',
        task: updatedTask,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('暂停爬取任务失败:', error);
      throw new BadRequestException('暂停爬取任务失败');
    }
  }

  /**
   * 恢复爬取任务
   */
  async resumeTask(id: string): Promise<TaskControlResult> {
    try {
      const task = await this.findOne(id);
      
      // 检查任务状态
      if (task.status !== TaskStatus.PAUSED) {
        return {
          success: false,
          message: '只有暂停的任务才能恢复',
          task,
        };
      }
      
      // 更新任务状态
      task.status = TaskStatus.RUNNING;
      
      const updatedTask = await this.taskRepository.save(task);
      
      this.logger.log(`恢复爬取任务: ${task.task_name} (ID: ${id})`);
      
      return {
        success: true,
        message: '任务恢复成功',
        task: updatedTask,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('恢复爬取任务失败:', error);
      throw new BadRequestException('恢复爬取任务失败');
    }
  }

  /**
   * 标记任务完成
   */
  async completeTask(id: string, result?: any): Promise<TaskControlResult> {
    try {
      const task = await this.findOne(id);
      
      // 更新任务状态
      task.status = TaskStatus.COMPLETED;
      task.completed_at = new Date();
      
      if (result) {
        task.result = result;
      }
      
      const updatedTask = await this.taskRepository.save(task);
      
      this.logger.log(`任务完成: ${task.task_name} (ID: ${id})`);
      
      return {
        success: true,
        message: '任务完成',
        task: updatedTask,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('标记任务完成失败:', error);
      throw new BadRequestException('标记任务完成失败');
    }
  }

  /**
   * 标记任务失败
   */
  async failTask(id: string, errorMessage: string): Promise<TaskControlResult> {
    try {
      const task = await this.findOne(id);
      
      // 更新任务状态
      task.status = TaskStatus.FAILED;
      task.completed_at = new Date();
      task.error_message = errorMessage;
      
      // 检查是否需要重试
      if (task.retry_count < task.max_retries) {
        task.retry_count += 1;
        task.next_retry_at = new Date(Date.now() + 5 * 60 * 1000); // 5分钟后重试
        task.status = TaskStatus.PENDING; // 重置为待执行状态
      }
      
      const updatedTask = await this.taskRepository.save(task);
      
      this.logger.log(`任务失败: ${task.task_name} (ID: ${id}), 错误: ${errorMessage}`);
      
      return {
        success: true,
        message: task.retry_count < task.max_retries ? '任务失败，将自动重试' : '任务失败',
        task: updatedTask,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('标记任务失败失败:', error);
      throw new BadRequestException('标记任务失败失败');
    }
  }

  /**
   * 更新任务进度
   */
  async updateProgress(id: string, progress: any): Promise<CrawlTask> {
    try {
      const task = await this.findOne(id);
      
      task.progress = progress;
      
      const updatedTask = await this.taskRepository.save(task);
      
      return updatedTask;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('更新任务进度失败:', error);
      throw new BadRequestException('更新任务进度失败');
    }
  }

  /**
   * 获取任务统计信息
   */
  async getStats(): Promise<TaskStats> {
    try {
      const totalCount = await this.taskRepository.count();
      
      // 状态统计
      const statusStats = await this.taskRepository
        .createQueryBuilder('task')
        .select('task.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .groupBy('task.status')
        .getRawMany();

      // 类型统计
      const typeStats = await this.taskRepository
        .createQueryBuilder('task')
        .select('task.task_type', 'type')
        .addSelect('COUNT(*)', 'count')
        .groupBy('task.task_type')
        .getRawMany();

      // 优先级统计
      const priorityStats = await this.taskRepository
        .createQueryBuilder('task')
        .select('task.priority', 'priority')
        .addSelect('COUNT(*)', 'count')
        .groupBy('task.priority')
        .getRawMany();

      // 特定状态统计
      const runningCount = await this.taskRepository.count({
        where: { status: TaskStatus.RUNNING },
      });

      const completedCount = await this.taskRepository.count({
        where: { status: TaskStatus.COMPLETED },
      });

      const failedCount = await this.taskRepository.count({
        where: { status: TaskStatus.FAILED },
      });

      // 平均执行时间和成功率
      const executionStats = await this.taskRepository
        .createQueryBuilder('task')
        .select('AVG(EXTRACT(EPOCH FROM (completed_at - started_at))/60)', 'avgExecutionTime')
        .where('task.started_at IS NOT NULL AND task.completed_at IS NOT NULL')
        .getRawOne();

      const successRate = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

      // 计算百分比
      const addPercentage = (stats: any[]) => {
        return stats.map(stat => ({
          ...stat,
          count: parseInt(stat.count),
          percentage: totalCount > 0 ? parseFloat(((stat.count / totalCount) * 100).toFixed(2)) : 0,
        }));
      };

      return {
        totalCount,
        statusStats: addPercentage(statusStats),
        typeStats: addPercentage(typeStats),
        priorityStats: addPercentage(priorityStats),
        runningCount,
        completedCount,
        failedCount,
        avgExecutionTime: parseFloat(executionStats?.avgExecutionTime || '0'),
        successRate: parseFloat(successRate.toFixed(2)),
      };
    } catch (error) {
      this.logger.error('获取任务统计信息失败:', error);
      throw new BadRequestException('获取任务统计信息失败');
    }
  }

  /**
   * 获取待执行的任务
   */
  async getPendingTasks(limit: number = 10): Promise<CrawlTask[]> {
    try {
      return await this.taskRepository.find({
        where: { status: TaskStatus.PENDING },
        order: { priority: 'DESC', created_at: 'ASC' },
        take: limit,
      });
    } catch (error) {
      this.logger.error('获取待执行任务失败:', error);
      throw new BadRequestException('获取待执行任务失败');
    }
  }

  /**
   * 构建查询构建器
   */
  private buildQueryBuilder(queryDto: QueryCrawlTaskDto): SelectQueryBuilder<CrawlTask> {
    const queryBuilder = this.taskRepository.createQueryBuilder('task');
    
    // 搜索关键词
    if (queryDto.search) {
      queryBuilder.andWhere('task.task_name ILIKE :search', { search: `%${queryDto.search}%` });
    }
    
    // 状态筛选
    if (queryDto.status) {
      queryBuilder.andWhere('task.status = :status', { status: queryDto.status });
    }
    
    // 任务类型筛选
    if (queryDto.task_type) {
      queryBuilder.andWhere('task.task_type = :taskType', { taskType: queryDto.task_type });
    }
    
    // 优先级筛选
    if (queryDto.priority) {
      queryBuilder.andWhere('task.priority = :priority', { priority: queryDto.priority });
    }
    
    // 执行者筛选
    if (queryDto.executor) {
      queryBuilder.andWhere('task.executor = :executor', { executor: queryDto.executor });
    }
    
    // 创建者筛选
    if (queryDto.created_by) {
      queryBuilder.andWhere('task.created_by = :createdBy', { createdBy: queryDto.created_by });
    }
    
    // 时间范围筛选
    if (queryDto.created_at_start) {
      queryBuilder.andWhere('task.created_at >= :createdAtStart', { 
        createdAtStart: queryDto.created_at_start 
      });
    }
    if (queryDto.created_at_end) {
      queryBuilder.andWhere('task.created_at <= :createdAtEnd', { 
        createdAtEnd: queryDto.created_at_end 
      });
    }
    
    if (queryDto.started_at_start) {
      queryBuilder.andWhere('task.started_at >= :startedAtStart', { 
        startedAtStart: queryDto.started_at_start 
      });
    }
    if (queryDto.started_at_end) {
      queryBuilder.andWhere('task.started_at <= :startedAtEnd', { 
        startedAtEnd: queryDto.started_at_end 
      });
    }
    
    if (queryDto.completed_at_start) {
      queryBuilder.andWhere('task.completed_at >= :completedAtStart', { 
        completedAtStart: queryDto.completed_at_start 
      });
    }
    if (queryDto.completed_at_end) {
      queryBuilder.andWhere('task.completed_at <= :completedAtEnd', { 
        completedAtEnd: queryDto.completed_at_end 
      });
    }
    
    return queryBuilder;
  }
}