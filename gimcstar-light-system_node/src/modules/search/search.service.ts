import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { InfluencerCurrent } from '../../database/entities/influencer-current.entity';
import { CrawlTask } from '../../database/entities/crawl-task.entity';

export interface SearchResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SearchOptions {
  keyword?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  filters?: Record<string, any>;
}

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(InfluencerCurrent, 'postgres')
    private readonly influencerCurrentRepository: Repository<InfluencerCurrent>,
    @InjectRepository(CrawlTask, 'postgres')
    private readonly crawlTaskRepository: Repository<CrawlTask>,
  ) {}

  /**
   * 搜索达人
   */
  async searchInfluencers(options: SearchOptions): Promise<SearchResult<InfluencerCurrent>> {
    const {
      keyword = '',
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      filters = {},
    } = options;

    const queryBuilder = this.influencerCurrentRepository
      .createQueryBuilder('influencer')
      .select([
        'influencer.influencer_id',
        'influencer.canonical_name',
        'influencer.canonical_avatar',
        'influencer.main_platform',
        'influencer.gender',
        'influencer.city',
        'influencer.follower',
        'influencer.interact_rate_within_30d',
        'influencer.star_index',
        'influencer.price_1_20',
        'influencer.price_20_60',
        'influencer.price_60',
        'influencer.is_excellent_author',
        'influencer.is_black_horse_author',
        'influencer.is_cocreate_author',
        'influencer.created_at',
        'influencer.updated_at',
      ]);

    // 关键词搜索
    if (keyword) {
      queryBuilder.andWhere(
        'influencer.canonical_name ILIKE :keyword',
        { keyword: `%${keyword}%` }
      );
    }

    // 应用过滤器
    this.applyInfluencerFilters(queryBuilder, filters);

    // 排序
    if (sortBy && ['created_at', 'updated_at', 'follower', 'interact_rate_within_30d', 'star_index'].includes(sortBy)) {
      if (sortBy === 'follower') {
        queryBuilder.orderBy('CAST(influencer.follower AS BIGINT)', sortOrder);
      } else if (sortBy === 'interact_rate_within_30d') {
        queryBuilder.orderBy('CAST(influencer.interact_rate_within_30d AS DECIMAL)', sortOrder);
      } else if (sortBy === 'star_index') {
        queryBuilder.orderBy('CAST(influencer.star_index AS DECIMAL)', sortOrder);
      } else {
        queryBuilder.orderBy(`influencer.${sortBy}`, sortOrder);
      }
    } else {
      queryBuilder.orderBy('influencer.created_at', 'DESC');
    }

    // 分页
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * 搜索爬取任务
   */
  async searchCrawlTasks(options: SearchOptions): Promise<SearchResult<CrawlTask>> {
    const {
      keyword = '',
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      filters = {},
    } = options;

    const queryBuilder = this.crawlTaskRepository
      .createQueryBuilder('task')
      .select([
        'task.id',
        'task.task_name',
        'task.task_type',
        'task.status',
        'task.priority',
        'task.description',
        'task.progress',
        'task.expected_completion_time',
        'task.actual_start_time',
        'task.actual_completion_time',
        'task.executor',
        'task.creator',
        'task.error_message',
        'task.created_at',
        'task.updated_at',
      ]);

    // 关键词搜索
    if (keyword) {
      queryBuilder.andWhere(
        '(task.task_name ILIKE :keyword OR task.description ILIKE :keyword OR task.executor ILIKE :keyword OR task.creator ILIKE :keyword)',
        { keyword: `%${keyword}%` }
      );
    }

    // 应用过滤器
    this.applyCrawlTaskFilters(queryBuilder, filters);

    // 排序
    if (sortBy && ['created_at', 'updated_at', 'actual_start_time', 'actual_completion_time', 'progress'].includes(sortBy)) {
      queryBuilder.orderBy(`task.${sortBy}`, sortOrder);
    } else {
      queryBuilder.orderBy('task.created_at', 'DESC');
    }

    // 分页
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * 获取搜索建议
   */
  async getSearchSuggestions(keyword: string, type: 'influencer' | 'task' = 'influencer'): Promise<string[]> {
    if (!keyword || keyword.length < 2) {
      return [];
    }

    if (type === 'influencer') {
      const results = await this.influencerCurrentRepository
        .createQueryBuilder('influencer')
        .select(['influencer.canonical_name', 'influencer.influencer_id'])
        .where('influencer.canonical_name ILIKE :keyword', {
          keyword: `%${keyword}%`,
        })
        .limit(10)
        .getMany();

      return results.map(item => item.canonical_name || item.influencer_id).filter(Boolean);
    } else {
      const results = await this.crawlTaskRepository
        .createQueryBuilder('task')
        .select(['task.task_name'])
        .where('task.task_name ILIKE :keyword', { keyword: `%${keyword}%` })
        .limit(10)
        .getMany();

      return results.map(item => item.task_name).filter(Boolean);
    }
  }

  /**
   * 应用达人过滤器
   */
  private applyInfluencerFilters(queryBuilder: SelectQueryBuilder<InfluencerCurrent>, filters: Record<string, any>) {
    // 平台过滤
    if (filters.platform) {
      queryBuilder.andWhere('influencer.main_platform = :platform', { platform: filters.platform });
    }

    // 性别过滤
    if (filters.gender) {
      queryBuilder.andWhere('influencer.gender = :gender', { gender: filters.gender });
    }

    // 城市过滤
    if (filters.city) {
      queryBuilder.andWhere('influencer.city = :city', { city: filters.city });
    }

    // 粉丝数范围
    if (filters.followerCountMin !== undefined) {
      queryBuilder.andWhere('CAST(influencer.follower AS BIGINT) >= :followerCountMin', {
        followerCountMin: parseInt(filters.followerCountMin.toString()),
      });
    }
    if (filters.followerCountMax !== undefined) {
      queryBuilder.andWhere('CAST(influencer.follower AS BIGINT) <= :followerCountMax', {
        followerCountMax: parseInt(filters.followerCountMax.toString()),
      });
    }

    // 互动率范围
    if (filters.engagementRateMin !== undefined) {
      queryBuilder.andWhere('CAST(influencer.interact_rate_within_30d AS DECIMAL) >= :engagementRateMin', {
        engagementRateMin: parseFloat(filters.engagementRateMin.toString()),
      });
    }
    if (filters.engagementRateMax !== undefined) {
      queryBuilder.andWhere('CAST(influencer.interact_rate_within_30d AS DECIMAL) <= :engagementRateMax', {
        engagementRateMax: parseFloat(filters.engagementRateMax.toString()),
      });
    }

    // 星图指数范围
    if (filters.xingtuIndexMin !== undefined) {
      queryBuilder.andWhere('CAST(influencer.star_index AS DECIMAL) >= :xingtuIndexMin', {
        xingtuIndexMin: parseFloat(filters.xingtuIndexMin.toString()),
      });
    }
    if (filters.xingtuIndexMax !== undefined) {
      queryBuilder.andWhere('CAST(influencer.star_index AS DECIMAL) <= :xingtuIndexMax', {
        xingtuIndexMax: parseFloat(filters.xingtuIndexMax.toString()),
      });
    }

    // 特殊标识过滤
    if (filters.isQuality !== undefined) {
      queryBuilder.andWhere('influencer.is_excellent_author = :isQuality', { isQuality: filters.isQuality });
    }
    if (filters.isDarkHorse !== undefined) {
      queryBuilder.andWhere('influencer.is_black_horse_author = :isDarkHorse', { isDarkHorse: filters.isDarkHorse });
    }
    if (filters.isCoCreation !== undefined) {
      queryBuilder.andWhere('influencer.is_cocreate_author = :isCoCreation', { isCoCreation: filters.isCoCreation });
    }

    // 时间范围过滤
    if (filters.createdAtStart) {
      queryBuilder.andWhere('influencer.created_at >= :createdAtStart', {
        createdAtStart: filters.createdAtStart,
      });
    }
    if (filters.createdAtEnd) {
      queryBuilder.andWhere('influencer.created_at <= :createdAtEnd', {
        createdAtEnd: filters.createdAtEnd,
      });
    }
  }

  /**
   * 应用爬取任务过滤器
   */
  private applyCrawlTaskFilters(queryBuilder: SelectQueryBuilder<CrawlTask>, filters: Record<string, any>) {
    // 任务状态过滤
    if (filters.status) {
      queryBuilder.andWhere('task.status = :status', { status: filters.status });
    }

    // 任务类型过滤
    if (filters.taskType) {
      queryBuilder.andWhere('task.task_type = :taskType', { taskType: filters.taskType });
    }

    // 优先级过滤
    if (filters.priority) {
      queryBuilder.andWhere('task.priority = :priority', { priority: filters.priority });
    }

    // 执行者过滤
    if (filters.executor) {
      queryBuilder.andWhere('task.executor = :executor', { executor: filters.executor });
    }

    // 创建者过滤
    if (filters.creator) {
      queryBuilder.andWhere('task.creator = :creator', { creator: filters.creator });
    }

    // 进度范围过滤
    if (filters.progressMin !== undefined) {
      queryBuilder.andWhere('task.progress >= :progressMin', { progressMin: filters.progressMin });
    }
    if (filters.progressMax !== undefined) {
      queryBuilder.andWhere('task.progress <= :progressMax', { progressMax: filters.progressMax });
    }

    // 时间范围过滤
    if (filters.createdAtStart) {
      queryBuilder.andWhere('task.created_at >= :createdAtStart', { createdAtStart: filters.createdAtStart });
    }
    if (filters.createdAtEnd) {
      queryBuilder.andWhere('task.created_at <= :createdAtEnd', { createdAtEnd: filters.createdAtEnd });
    }
    if (filters.startTimeStart) {
      queryBuilder.andWhere('task.actual_start_time >= :startTimeStart', { startTimeStart: filters.startTimeStart });
    }
    if (filters.startTimeEnd) {
      queryBuilder.andWhere('task.actual_start_time <= :startTimeEnd', { startTimeEnd: filters.startTimeEnd });
    }
    if (filters.completionTimeStart) {
      queryBuilder.andWhere('task.actual_completion_time >= :completionTimeStart', {
        completionTimeStart: filters.completionTimeStart,
      });
    }
    if (filters.completionTimeEnd) {
      queryBuilder.andWhere('task.actual_completion_time <= :completionTimeEnd', {
        completionTimeEnd: filters.completionTimeEnd,
      });
    }
  }
}