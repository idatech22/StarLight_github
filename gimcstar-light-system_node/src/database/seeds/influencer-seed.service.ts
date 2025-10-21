import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InfluencerCurrent } from '../entities/influencer-current.entity';
import { CrawlTask } from '../entities/crawl-task.entity';
import { DataFactoryService } from '../../services/data-factory.service';

@Injectable()
export class InfluencerSeedService {
  private readonly logger = new Logger(InfluencerSeedService.name);

  constructor(
    @InjectRepository(InfluencerCurrent, 'postgresql')
    private readonly influencerRepository: Repository<InfluencerCurrent>,
    
    @InjectRepository(CrawlTask, 'postgresql')
    private readonly crawlTaskRepository: Repository<CrawlTask>,
    
    private readonly dataFactoryService: DataFactoryService,
  ) {}

  /**
   * 清空现有数据
   */
  async clearData(): Promise<void> {
    this.logger.log('开始清空现有数据...');
    
    try {
      await this.crawlTaskRepository.delete({});
      await this.influencerRepository.delete({});
      
      this.logger.log('数据清空完成');
    } catch (error) {
      this.logger.error('清空数据失败:', error);
      throw error;
    }
  }

  /**
   * 种植达人数据
   */
  async seedInfluencers(count: number = 1000): Promise<void> {
    this.logger.log(`开始生成 ${count} 条达人数据...`);
    
    try {
      const batchSize = 100;
      const batches = Math.ceil(count / batchSize);
      
      for (let i = 0; i < batches; i++) {
        const currentBatchSize = Math.min(batchSize, count - i * batchSize);
        const influencerData = this.dataFactoryService.generateBatchInfluencerData(currentBatchSize);
        
        // 创建实体实例
        const influencers = influencerData.map(data => {
          const influencer = this.influencerRepository.create(data);
          return influencer;
        });
        
        await this.influencerRepository.save(influencers);
        
        this.logger.log(`已完成第 ${i + 1}/${batches} 批次，共 ${currentBatchSize} 条数据`);
      }
      
      this.logger.log(`达人数据生成完成，共 ${count} 条`);
    } catch (error) {
      this.logger.error('生成达人数据失败:', error);
      throw error;
    }
  }

  /**
   * 种植爬取任务数据
   */
  async seedCrawlTasks(count: number = 50): Promise<void> {
    this.logger.log(`开始生成 ${count} 条爬取任务数据...`);
    
    try {
      const taskData = this.dataFactoryService.generateBatchCrawlTaskData(count);
      
      // 创建实体实例
      const tasks = taskData.map(data => {
        const task = this.crawlTaskRepository.create(data);
        return task;
      });
      
      await this.crawlTaskRepository.save(tasks);
      
      this.logger.log(`爬取任务数据生成完成，共 ${count} 条`);
    } catch (error) {
      this.logger.error('生成爬取任务数据失败:', error);
      throw error;
    }
  }

  /**
   * 执行完整的数据种植
   */
  async seedAll(options?: {
    influencerCount?: number;
    taskCount?: number;
    clearExisting?: boolean;
  }): Promise<void> {
    const {
      influencerCount = 1000,
      taskCount = 50,
      clearExisting = true
    } = options || {};

    this.logger.log('开始执行完整数据种植...');
    
    try {
      if (clearExisting) {
        await this.clearData();
      }
      
      await this.seedInfluencers(influencerCount);
      await this.seedCrawlTasks(taskCount);
      
      this.logger.log('数据种植完成！');
      this.logger.log(`- 达人数据: ${influencerCount} 条`);
      this.logger.log(`- 爬取任务: ${taskCount} 条`);
    } catch (error) {
      this.logger.error('数据种植失败:', error);
      throw error;
    }
  }

  /**
   * 获取数据统计信息
   */
  async getDataStats(): Promise<{
    influencerCount: number;
    taskCount: number;
    platformStats: any;
    statusStats: any;
  }> {
    try {
      const [influencerCount, taskCount] = await Promise.all([
        this.influencerRepository.count(),
        this.crawlTaskRepository.count()
      ]);

      // 获取平台分布统计
      const platformStats = await this.influencerRepository
        .createQueryBuilder('influencer')
        .select('influencer.main_platform', 'platform')
        .addSelect('COUNT(*)', 'count')
        .groupBy('influencer.main_platform')
        .getRawMany();

      // 获取任务状态统计
      const statusStats = await this.crawlTaskRepository
        .createQueryBuilder('task')
        .select('task.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .groupBy('task.status')
        .getRawMany();

      return {
        influencerCount,
        taskCount,
        platformStats,
        statusStats
      };
    } catch (error) {
      this.logger.error('获取数据统计失败:', error);
      throw error;
    }
  }

  /**
   * 增量添加达人数据
   */
  async addMoreInfluencers(count: number): Promise<void> {
    this.logger.log(`开始增量添加 ${count} 条达人数据...`);
    
    try {
      await this.seedInfluencers(count);
      this.logger.log(`增量添加完成，新增 ${count} 条达人数据`);
    } catch (error) {
      this.logger.error('增量添加达人数据失败:', error);
      throw error;
    }
  }

  /**
   * 更新现有数据的某些字段（模拟数据更新）
   */
  async updateRandomInfluencers(count: number = 100): Promise<void> {
    this.logger.log(`开始随机更新 ${count} 条达人数据...`);
    
    try {
      // 随机获取一些达人
      const influencers = await this.influencerRepository
        .createQueryBuilder('influencer')
        .orderBy('RANDOM()')
        .limit(count)
        .getMany();

      for (const influencer of influencers) {
        // 模拟数据更新
        const updateData = this.dataFactoryService.generateInfluencerData();
        
        // 只更新部分字段
        influencer.follower = updateData.follower || influencer.follower;
        influencer.interact_rate_within_30d = updateData.interact_rate_within_30d || influencer.interact_rate_within_30d;
        influencer.fans_increment_within_15d = updateData.fans_increment_within_15d || influencer.fans_increment_within_15d;
        influencer.fans_increment_within_30d = updateData.fans_increment_within_30d || influencer.fans_increment_within_30d;
        influencer.last_seen_at = new Date();
      }

      await this.influencerRepository.save(influencers);
      
      this.logger.log(`随机更新完成，更新了 ${influencers.length} 条达人数据`);
    } catch (error) {
      this.logger.error('随机更新达人数据失败:', error);
      throw error;
    }
  }
}