import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder, In } from 'typeorm';
import { InfluencerCurrent } from '../../database/entities/influencer-current.entity';
import { SourceAccount } from '../../database/entities/source-account.entity';
import {
  CreateInfluencerCurrentDto,
  UpdateInfluencerCurrentDto,
  QueryInfluencerCurrentDto,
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

export interface InfluencerStats {
  totalCount: number;
  platformStats: Array<{ platform: string; count: number; percentage: number }>;
  genderStats: Array<{ gender: string; count: number; percentage: number }>;
  authorTypeStats: Array<{ type: string; count: number; percentage: number }>;
  followerRangeStats: Array<{ range: string; count: number; percentage: number }>;
  excellentAuthorCount: number;
  blackHorseAuthorCount: number;
  ecommerceEnabledCount: number;
  avgFollower: number;
  avgInteractRate: number;
  avgStarIndex: number;
}

@Injectable()
export class InfluencerCurrentService {
  private readonly logger = new Logger(InfluencerCurrentService.name);

  constructor(
    @InjectRepository(InfluencerCurrent, 'postgres')
    private readonly influencerRepository: Repository<InfluencerCurrent>,
    @InjectRepository(SourceAccount, 'postgres')
    private readonly sourceAccountRepository: Repository<SourceAccount>,
  ) {}

  /**
   * 创建达人
   */
  async create(createDto: CreateInfluencerCurrentDto): Promise<InfluencerCurrent> {
    try {
      const influencer = this.influencerRepository.create(createDto);
      const savedInfluencer = await this.influencerRepository.save(influencer);
      
      // 如果提供了星图ID，创建source_account记录
      if (createDto.star_id) {
        const sourceAccount = this.sourceAccountRepository.create({
          influencer_id: savedInfluencer.influencer_id,
          source_type: 'official',
          source_platform: 'douyin' as any,
          platform_uid: createDto.star_id,
          first_seen_at: new Date(),
          last_seen_at: new Date(),
        });
        
        await this.sourceAccountRepository.save(sourceAccount);
        this.logger.log(`创建source_account记录成功: 星图ID ${createDto.star_id} -> 达人ID ${savedInfluencer.influencer_id}`);
      }
      
      this.logger.log(`创建达人成功: ${savedInfluencer.canonical_name} (ID: ${savedInfluencer.influencer_id})`);
      return savedInfluencer;
    } catch (error) {
      this.logger.error('创建达人失败:', error);
      throw new BadRequestException('创建达人失败');
    }
  }

  /**
   * 分页查询达人
   */
  async findAll(queryDto: QueryInfluencerCurrentDto): Promise<PaginationResult<InfluencerCurrent>> {
    try {
      const { page = 1, limit = 20, sort_by = 'created_at', sort_order = 'DESC' } = queryDto;
      
      const queryBuilder = this.buildQueryBuilder(queryDto);
      
      // 添加排序
      queryBuilder.orderBy(`influencer.${sort_by}`, sort_order);
      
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
      this.logger.error('查询达人列表失败:', error);
      throw new BadRequestException('查询达人列表失败');
    }
  }

  /**
   * 根据ID查询达人
   */
  async findOne(id: string): Promise<InfluencerCurrent> {
    try {
      const influencer = await this.influencerRepository.findOne({
        where: { influencer_id: id },
      });
      
      if (!influencer) {
        throw new NotFoundException(`达人不存在 (ID: ${id})`);
      }
      
      return influencer;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('查询达人详情失败:', error);
      throw new BadRequestException('查询达人详情失败');
    }
  }

  /**
   * 获取所有达人数据（不分页）
   */
  async findAllData(): Promise<InfluencerCurrent[]> {
    try {
      const influencers = await this.influencerRepository.find({
        order: { updated_at: 'DESC' },
      });
      
      this.logger.log(`成功获取所有达人数据，共 ${influencers.length} 条记录`);
      return influencers;
    } catch (error) {
      this.logger.error('获取所有达人数据失败:', error);
      throw new BadRequestException('获取所有达人数据失败');
    }
  }

  /**
   * 更新达人
   */
  async update(id: string, updateDto: UpdateInfluencerCurrentDto): Promise<InfluencerCurrent> {
    try {
      const influencer = await this.findOne(id);
      
      // 合并更新数据
      Object.assign(influencer, updateDto);
      
      const updatedInfluencer = await this.influencerRepository.save(influencer);
      
      this.logger.log(`更新达人成功: ${updatedInfluencer.canonical_name} (ID: ${id})`);
      return updatedInfluencer;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('更新达人失败:', error);
      throw new BadRequestException('更新达人失败');
    }
  }

  /**
   * 删除达人
   */
  async remove(id: string): Promise<void> {
    try {
      const influencer = await this.findOne(id);
      
      await this.influencerRepository.remove(influencer);
      
      this.logger.log(`删除达人成功: ${influencer.canonical_name} (ID: ${id})`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('删除达人失败:', error);
      throw new BadRequestException('删除达人失败');
    }
  }

  /**
   * 批量删除达人
   */
  async removeBatch(ids: string[]): Promise<{ deletedCount: number; failedIds: string[] }> {
    const failedIds: string[] = [];
    let deletedCount = 0;

    for (const id of ids) {
      try {
        await this.remove(id);
        deletedCount++;
      } catch (error) {
        failedIds.push(id);
        this.logger.warn(`删除达人失败 (ID: ${id}):`, error.message);
      }
    }

    this.logger.log(`批量删除完成: 成功 ${deletedCount} 个，失败 ${failedIds.length} 个`);
    
    return { deletedCount, failedIds };
  }

  /**
   * 获取达人统计信息
   */
  async getStats(): Promise<InfluencerStats> {
    try {
      const totalCount = await this.influencerRepository.count();
      
      // 平台统计
      const platformStats = await this.influencerRepository
        .createQueryBuilder('influencer')
        .select('influencer.main_platform', 'platform')
        .addSelect('COUNT(*)', 'count')
        .groupBy('influencer.main_platform')
        .getRawMany();

      // 性别统计
      const genderStats = await this.influencerRepository
        .createQueryBuilder('influencer')
        .select('influencer.gender', 'gender')
        .addSelect('COUNT(*)', 'count')
        .groupBy('influencer.gender')
        .getRawMany();

      // 达人类型统计
      const authorTypeStats = await this.influencerRepository
        .createQueryBuilder('influencer')
        .select('influencer.author_type', 'type')
        .addSelect('COUNT(*)', 'count')
        .groupBy('influencer.author_type')
        .getRawMany();

      // 粉丝数范围统计
      const followerRangeStats = await this.influencerRepository
        .createQueryBuilder('influencer')
        .select(`
          CASE 
            WHEN follower < 10000 THEN '1万以下'
            WHEN follower < 100000 THEN '1万-10万'
            WHEN follower < 1000000 THEN '10万-100万'
            WHEN follower < 10000000 THEN '100万-1000万'
            ELSE '1000万以上'
          END as range
        `)
        .addSelect('COUNT(*)', 'count')
        .groupBy('range')
        .getRawMany();

      // 特殊达人统计
      const excellentAuthorCount = await this.influencerRepository.count({
        where: { is_excellent_author: true },
      });

      const blackHorseAuthorCount = await this.influencerRepository.count({
        where: { is_black_horse_author: true },
      });

      const ecommerceEnabledCount = await this.influencerRepository.count({
        where: { e_commerce_enable: true },
      });

      // 平均值统计
      const avgStats = await this.influencerRepository
        .createQueryBuilder('influencer')
        .select('AVG(follower)', 'avgFollower')
        .addSelect('AVG(interact_rate_within_30d)', 'avgInteractRate')
        .addSelect('AVG(star_index)', 'avgStarIndex')
        .getRawOne();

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
        platformStats: addPercentage(platformStats),
        genderStats: addPercentage(genderStats),
        authorTypeStats: addPercentage(authorTypeStats),
        followerRangeStats: addPercentage(followerRangeStats),
        excellentAuthorCount,
        blackHorseAuthorCount,
        ecommerceEnabledCount,
        avgFollower: parseFloat(avgStats?.avgFollower || '0'),
        avgInteractRate: parseFloat(avgStats?.avgInteractRate || '0'),
        avgStarIndex: parseFloat(avgStats?.avgStarIndex || '0'),
      };
    } catch (error) {
      this.logger.error('获取统计信息失败:', error);
      throw new BadRequestException('获取统计信息失败');
    }
  }

  /**
   * 搜索达人（支持模糊搜索）
   */
  async search(keyword: string, limit: number = 20): Promise<InfluencerCurrent[]> {
    try {
      return await this.influencerRepository
        .createQueryBuilder('influencer')
        .where('influencer.canonical_name ILIKE :keyword', { keyword: `%${keyword}%` })
        .orWhere('influencer.city ILIKE :keyword', { keyword: `%${keyword}%` })
        .orWhere('influencer.province ILIKE :keyword', { keyword: `%${keyword}%` })
        .orWhere('influencer.content_theme_labels_180d && :themes', { 
          themes: [keyword] 
        })
        .limit(limit)
        .getMany();
    } catch (error) {
      this.logger.error('搜索达人失败:', error);
      throw new BadRequestException('搜索达人失败');
    }
  }

  /**
   * 获取推荐达人（基于条件）
   */
  async getRecommendations(criteria: {
    minFollower?: number;
    maxFollower?: number;
    platforms?: string[];
    themes?: string[];
    limit?: number;
  }): Promise<InfluencerCurrent[]> {
    try {
      const { minFollower, maxFollower, platforms, themes, limit = 10 } = criteria;
      
      const queryBuilder = this.influencerRepository.createQueryBuilder('influencer');
      
      if (minFollower) {
        queryBuilder.andWhere('influencer.follower >= :minFollower', { minFollower });
      }
      
      if (maxFollower) {
        queryBuilder.andWhere('influencer.follower <= :maxFollower', { maxFollower });
      }
      
      if (platforms && platforms.length > 0) {
        queryBuilder.andWhere('influencer.main_platform IN (:...platforms)', { platforms });
      }
      
      if (themes && themes.length > 0) {
        queryBuilder.andWhere('influencer.content_theme_labels_180d && :themes', { themes });
      }
      
      // 优先推荐优质达人
      queryBuilder
        .orderBy('influencer.is_excellent_author', 'DESC')
        .addOrderBy('influencer.star_index', 'DESC')
        .addOrderBy('influencer.interact_rate_within_30d', 'DESC')
        .limit(limit);
      
      return await queryBuilder.getMany();
    } catch (error) {
      this.logger.error('获取推荐达人失败:', error);
      throw new BadRequestException('获取推荐达人失败');
    }
  }

  /**
   * 构建查询构建器
   */
  private buildQueryBuilder(queryDto: QueryInfluencerCurrentDto): SelectQueryBuilder<InfluencerCurrent> {
    const queryBuilder = this.influencerRepository.createQueryBuilder('influencer');
    
    // 搜索关键词
    if (queryDto.search) {
      queryBuilder.andWhere(
        '(influencer.canonical_name ILIKE :search OR influencer.city ILIKE :search OR influencer.province ILIKE :search)',
        { search: `%${queryDto.search}%` }
      );
    }
    
    // 平台筛选
    if (queryDto.main_platform) {
      queryBuilder.andWhere('influencer.main_platform = :platform', { platform: queryDto.main_platform });
    }
    
    // 性别筛选
    if (queryDto.gender) {
      queryBuilder.andWhere('influencer.gender = :gender', { gender: queryDto.gender });
    }
    
    // 城市筛选
    if (queryDto.city) {
      queryBuilder.andWhere('influencer.city = :city', { city: queryDto.city });
    }
    
    // 省份筛选
    if (queryDto.province) {
      queryBuilder.andWhere('influencer.province = :province', { province: queryDto.province });
    }
    
    // 达人类型筛选
    if (queryDto.author_type) {
      queryBuilder.andWhere('influencer.author_type = :authorType', { authorType: queryDto.author_type });
    }
    
    // 账号状态筛选
    if (queryDto.account_status) {
      queryBuilder.andWhere('influencer.account_status = :status', { status: queryDto.account_status });
    }
    
    // 粉丝数范围筛选
    if (queryDto.min_follower !== undefined) {
      queryBuilder.andWhere('CAST(influencer.follower AS BIGINT) >= :minFollower', { minFollower: queryDto.min_follower });
    }
    if (queryDto.max_follower !== undefined) {
      queryBuilder.andWhere('CAST(influencer.follower AS BIGINT) <= :maxFollower', { maxFollower: queryDto.max_follower });
    }
    
    // 互动率范围筛选
    if (queryDto.min_interact_rate !== undefined) {
      queryBuilder.andWhere('CAST(influencer.interact_rate_within_30d AS DECIMAL) >= :minInteractRate', { 
        minInteractRate: queryDto.min_interact_rate 
      });
    }
    if (queryDto.max_interact_rate !== undefined) {
      queryBuilder.andWhere('CAST(influencer.interact_rate_within_30d AS DECIMAL) <= :maxInteractRate', { 
        maxInteractRate: queryDto.max_interact_rate 
      });
    }
    
    // 星图指数范围筛选
    if (queryDto.min_star_index !== undefined) {
      queryBuilder.andWhere('CAST(influencer.star_index AS DECIMAL) >= :minStarIndex', { 
        minStarIndex: queryDto.min_star_index 
      });
    }
    if (queryDto.max_star_index !== undefined) {
      queryBuilder.andWhere('CAST(influencer.star_index AS DECIMAL) <= :maxStarIndex', { 
        maxStarIndex: queryDto.max_star_index 
      });
    }
    
    // 报价范围筛选
    if (queryDto.min_price_1_20 !== undefined) {
      queryBuilder.andWhere('CAST(influencer.price_1_20 AS DECIMAL) >= :minPrice1_20', { 
        minPrice1_20: queryDto.min_price_1_20 
      });
    }
    if (queryDto.max_price_1_20 !== undefined) {
      queryBuilder.andWhere('CAST(influencer.price_1_20 AS DECIMAL) <= :maxPrice1_20', { 
        maxPrice1_20: queryDto.max_price_1_20 
      });
    }
    
    // 布尔值筛选
    if (queryDto.e_commerce_enable !== undefined) {
      queryBuilder.andWhere('influencer.e_commerce_enable = :ecommerceEnable', { 
        ecommerceEnable: queryDto.e_commerce_enable 
      });
    }
    
    if (queryDto.is_excellent_author !== undefined) {
      queryBuilder.andWhere('influencer.is_excellent_author = :isExcellent', { 
        isExcellent: queryDto.is_excellent_author 
      });
    }
    
    if (queryDto.is_black_horse_author !== undefined) {
      queryBuilder.andWhere('influencer.is_black_horse_author = :isBlackHorse', { 
        isBlackHorse: queryDto.is_black_horse_author 
      });
    }
    
    if (queryDto.is_cocreate_author !== undefined) {
      queryBuilder.andWhere('influencer.is_cocreate_author = :isCocreate', { 
        isCocreate: queryDto.is_cocreate_author 
      });
    }
    
    // 内容主题筛选
    if (queryDto.content_themes && queryDto.content_themes.length > 0) {
      queryBuilder.andWhere('influencer.content_theme_labels_180d && :themes', { 
        themes: queryDto.content_themes 
      });
    }
    
    // 电商等级筛选
    if (queryDto.author_ecom_level) {
      queryBuilder.andWhere('influencer.author_ecom_level = :ecomLevel', { 
        ecomLevel: queryDto.author_ecom_level 
      });
    }
    
    // 达人等级范围筛选
    if (queryDto.min_author_level !== undefined) {
      queryBuilder.andWhere('influencer.author_level >= :minAuthorLevel', { 
        minAuthorLevel: queryDto.min_author_level 
      });
    }
    if (queryDto.max_author_level !== undefined) {
      queryBuilder.andWhere('influencer.author_level <= :maxAuthorLevel', { 
        maxAuthorLevel: queryDto.max_author_level 
      });
    }
    
    // 时间范围筛选
    if (queryDto.created_at_start) {
      queryBuilder.andWhere('influencer.created_at >= :createdAtStart', { 
        createdAtStart: queryDto.created_at_start 
      });
    }
    if (queryDto.created_at_end) {
      queryBuilder.andWhere('influencer.created_at <= :createdAtEnd', { 
        createdAtEnd: queryDto.created_at_end 
      });
    }
    
    if (queryDto.updated_at_start) {
      queryBuilder.andWhere('influencer.updated_at >= :updatedAtStart', { 
        updatedAtStart: queryDto.updated_at_start 
      });
    }
    if (queryDto.updated_at_end) {
      queryBuilder.andWhere('influencer.updated_at <= :updatedAtEnd', { 
        updatedAtEnd: queryDto.updated_at_end 
      });
    }
    
    return queryBuilder;
  }
}