import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CrawlTask, TaskStatus } from '../../database/entities/crawl-task.entity';
import { CrawlerClientService } from './crawler-client.service';
import { DataProcessorService } from './data-processor.service';

@Injectable()
export class CrawlerIntegrationService {
  private readonly logger = new Logger(CrawlerIntegrationService.name);

  constructor(
    @InjectRepository(CrawlTask, 'postgres')
    private crawlTaskRepository: Repository<CrawlTask>,
    private crawlerClientService: CrawlerClientService,
    private dataProcessorService: DataProcessorService,
  ) {}

  /**
   * 手动同步任务状态
   * 检查运行中的任务状态
   */
  async syncTaskStatus() {
    try {
      // 获取所有运行中的任务
      const runningTasks = await this.crawlTaskRepository.find({
        where: { status: TaskStatus.RUNNING },
        take: 100,
      });

      if (runningTasks.length === 0) {
        return;
      }

      this.logger.debug(`开始同步 ${runningTasks.length} 个运行中任务的状态`);

      for (const task of runningTasks) {
        const crawlerTaskId = task.config?.crawler_task_id;
        if (!crawlerTaskId) {
          continue;
        }

        try {
          // 从爬虫工具获取任务状态
          const crawlerTask = await this.crawlerClientService.getTask(crawlerTaskId);
          
          // 根据爬虫任务状态更新本地任务
          await this.updateLocalTaskFromCrawlerTask(task.task_id, crawlerTask);
        } catch (error) {
          this.logger.warn(`同步任务状态失败 (${task.task_id}):`, error);
        }
      }

      this.logger.debug('任务状态同步完成');
    } catch (error) {
      this.logger.error('定时同步任务状态失败:', error);
    }
  }

  /**
   * 根据爬虫任务状态更新本地任务
   */
  private async updateLocalTaskFromCrawlerTask(localTaskId: string, crawlerTask: any) {
    try {
      const updates: any = {
        progress: crawlerTask.progress,
      };

      // 映射状态
      switch (crawlerTask.status?.toLowerCase()) {
        case 'completed':
          updates.status = TaskStatus.COMPLETED;
          updates.completed_at = new Date(crawlerTask.completed_at);
          updates.result = crawlerTask.result;
          break;
        case 'failed':
          updates.status = TaskStatus.FAILED;
          updates.completed_at = new Date();
          updates.error_message = crawlerTask.error_message || '爬虫任务执行失败';
          break;
        case 'cancelled':
          updates.status = TaskStatus.CANCELLED;
          updates.completed_at = new Date();
          break;
        case 'paused':
          updates.status = TaskStatus.PAUSED;
          break;
        case 'running':
          // 任务仍在运行，只更新进度
          break;
        default:
          this.logger.warn(`未知的爬虫任务状态: ${crawlerTask.status}`);
          return;
      }

      // 更新本地任务
      await this.crawlTaskRepository.update(localTaskId, updates);
      
      this.logger.debug(`已更新任务状态: ${localTaskId} -> ${crawlerTask.status}`);
    } catch (error) {
      this.logger.error(`更新本地任务失败 (${localTaskId}):`, error);
    }
  }

  /**
   * 快速爬取达人数据
   */
  async quickCrawlInfluencers(params: {
    platform: 'DOUYIN' | 'XIAOHONGSHU' | 'KUAISHOU' | 'BILIBILI';
    keywords?: string[];
    user_ids?: string[];
    hashtags?: string[];
    max_results?: number;
  }) {
    try {
      this.logger.log(`开始快速爬取达人数据: ${params.platform}`);
      
      // 调用爬虫工具的快速爬取接口
      const crawlerTask = await this.crawlerClientService.quickCrawl(params);
      
      // 创建本地任务记录
      const localTaskData = {
        task_name: `快速爬取-${params.platform}-${Date.now()}`,
        task_type: 'CRAWL' as any,
        priority: 'HIGH' as any,
        description: `快速爬取 ${params.platform} 平台达人数据`,
        config: params,
        external_task_id: crawlerTask.task_id,
        status: TaskStatus.RUNNING,
        created_at: new Date(),
        updated_at: new Date(),
      };
      
      const localTask = await this.crawlTaskRepository.save(localTaskData);

      this.logger.log(`快速爬取任务创建成功: ${localTask.task_id} (爬虫任务: ${crawlerTask.task_id})`);
      
      return {
        local_task_id: localTask.task_id,
        crawler_task_id: crawlerTask.task_id,
        status: crawlerTask.status,
      };
    } catch (error) {
      this.logger.error('快速爬取失败:', error);
      throw error;
    }
  }

  /**
   * 处理爬取到的数据
   */
  async processInfluencerData(params: {
    influencer_id: string;
    process_type?: string;
  }) {
    try {
      this.logger.log(`开始处理达人数据: ${params.influencer_id}`);
      
      // 调用爬虫工具的数据处理接口
      const crawlerTask = await this.crawlerClientService.processData(params);
      
      // 创建本地任务记录
      const localTaskData = {
        task_name: `数据处理-${params.influencer_id}-${Date.now()}`,
        task_type: 'PROCESS' as any,
        priority: 'NORMAL' as any,
        description: `处理达人 ${params.influencer_id} 的数据`,
        config: params,
        external_task_id: crawlerTask.task_id,
        status: TaskStatus.RUNNING,
        created_at: new Date(),
        updated_at: new Date(),
      };
      
      const localTask = await this.crawlTaskRepository.save(localTaskData);

      this.logger.log(`数据处理任务创建成功: ${localTask.task_id} (爬虫任务: ${crawlerTask.task_id})`);
      
      return {
        local_task_id: localTask.task_id,
        crawler_task_id: crawlerTask.task_id,
        status: crawlerTask.status,
      };
    } catch (error) {
      this.logger.error('数据处理失败:', error);
      throw error;
    }
  }

  /**
   * 获取爬虫系统统计信息
   */
  async getCrawlerSystemStats() {
    try {
      const stats = await this.crawlerClientService.getSystemStats();
      return stats;
    } catch (error) {
      this.logger.error('获取爬虫系统统计信息失败:', error);
      throw error;
    }
  }

  /**
   * 检查爬虫服务健康状态
   */
  async checkCrawlerHealth() {
    try {
      const health = await this.crawlerClientService.healthCheck();
      return {
        status: 'healthy',
        crawler_service: health,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('爬虫服务健康检查失败:', error);
      return {
        status: 'unhealthy',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }
}