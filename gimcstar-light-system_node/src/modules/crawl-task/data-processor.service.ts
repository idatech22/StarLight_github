import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InfluencerCurrent, PlatformType, GenderType, AuthorTypeEnum, AccountStatusEnum } from '../../database/entities/influencer-current.entity';

export interface CrawlerInfluencerData {
  // 基础信息
  name: string;
  avatar?: string;
  platform: string;
  gender?: string;
  location?: {
    city?: string;
    province?: string;
  };
  
  // 账号信息
  user_id?: string;
  account_type?: string;
  account_status?: string;
  
  // 粉丝和互动数据
  follower_count?: number;
  following_count?: number;
  video_count?: number;
  like_count?: number;
  
  // 互动率和指数
  engagement_rate?: number;
  star_index?: number;
  
  // 价格信息
  pricing?: {
    video_1_20s?: number;
    video_20_60s?: number;
    video_60s_plus?: number;
  };
  
  // 电商信息
  ecommerce?: {
    enabled?: boolean;
    level?: string;
    gmv_range?: string;
  };
  
  // 内容标签
  content_themes?: string[];
  tags?: string[];
  
  // 其他数据
  bio?: string;
  verified?: boolean;
  last_active?: string;
  
  // 元数据
  crawl_time?: string;
  source_url?: string;
  data_quality?: any;
}

@Injectable()
export class DataProcessorService {
  private readonly logger = new Logger(DataProcessorService.name);

  constructor(
    @InjectRepository(InfluencerCurrent, 'postgres')
    private readonly influencerRepository: Repository<InfluencerCurrent>,
  ) {}

  /**
   * 处理爬虫获取的达人数据
   */
  async processInfluencerData(crawlerData: CrawlerInfluencerData[]): Promise<{
    success: number;
    failed: number;
    errors: string[];
  }> {
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    this.logger.log(`开始处理 ${crawlerData.length} 条达人数据`);

    for (const data of crawlerData) {
      try {
        await this.processSingleInfluencer(data);
        success++;
      } catch (error) {
        failed++;
        const errorMsg = `处理达人数据失败 (${data.name}): ${error.message}`;
        this.logger.error(errorMsg);
        errors.push(errorMsg);
      }
    }

    this.logger.log(`数据处理完成: 成功 ${success} 条，失败 ${failed} 条`);
    
    return { success, failed, errors };
  }

  /**
   * 处理单个达人数据
   */
  private async processSingleInfluencer(data: CrawlerInfluencerData): Promise<InfluencerCurrent> {
    // 数据转换和清洗
    const influencerData = this.transformCrawlerData(data);
    
    // 检查是否已存在（基于姓名和平台）
    const existing = await this.findExistingInfluencer(
      influencerData.canonical_name || '',
      influencerData.main_platform || PlatformType.OTHER
    );

    if (existing) {
      // 更新现有数据
      return await this.updateInfluencer(existing, influencerData);
    } else {
      // 创建新数据
      return await this.createInfluencer(influencerData);
    }
  }

  /**
   * 转换爬虫数据为数据库实体格式
   */
  private transformCrawlerData(data: CrawlerInfluencerData): Partial<InfluencerCurrent> {
    const transformed: Partial<InfluencerCurrent> = {
      // 基础信息
      canonical_name: this.cleanString(data.name) || '',
      canonical_name_source: 'crawler',
      canonical_avatar: data.avatar || undefined,
      canonical_avatar_source: data.avatar ? 'crawler' : undefined,
      
      // 平台信息
      main_platform: this.mapPlatform(data.platform),
      
      // 性别信息
      gender: this.mapGender(data.gender || ''),
      gender_source: data.gender ? 'crawler' : undefined,
      
      // 地理信息
      city: data.location?.city || undefined,
      city_source: data.location?.city ? 'crawler' : undefined,
      province: data.location?.province || undefined,
      province_source: data.location?.province ? 'crawler' : undefined,
      
      // 账号类型和状态
      author_type: this.mapAuthorType(data.account_type || ''),
      author_type_source: data.account_type ? 'crawler' : undefined,
      account_status: this.mapAccountStatus(data.account_status || ''),
      
      // 粉丝和互动数据
      follower: data.follower_count || undefined,
      follower_source: data.follower_count ? 'crawler' : undefined,
      interact_rate_within_30d: data.engagement_rate || undefined,
      star_index: data.star_index || undefined,
      
      // 价格信息
      price_1_20: data.pricing?.video_1_20s || undefined,
      price_20_60: data.pricing?.video_20_60s || undefined,
      price_60: data.pricing?.video_60s_plus || undefined,
      
      // 电商信息
      e_commerce_enable: data.ecommerce?.enabled || false,
      author_ecom_level: data.ecommerce?.level || undefined,
      ecom_gmv_30d_range: data.ecommerce?.gmv_range || undefined,
      
      // 内容标签
      content_theme_labels_180d: data.content_themes || [],
      tags_relation: data.tags ? { tags: data.tags } : undefined,
      
      // 数据质量和来源
      data_quality: {
        source: 'crawler',
        crawl_time: data.crawl_time || new Date().toISOString(),
        source_url: data.source_url,
        completeness: this.calculateDataCompleteness(data),
        ...data.data_quality,
      },
      
      // 时间戳
      last_seen_at: new Date(),
    };

    return transformed;
  }

  /**
   * 查找现有达人数据
   */
  private async findExistingInfluencer(
    name: string,
    platform: PlatformType
  ): Promise<InfluencerCurrent | null> {
    if (!name) return null;
    
    return await this.influencerRepository.findOne({
      where: {
        canonical_name: name,
        main_platform: platform,
      },
    });
  }

  /**
   * 创建新的达人数据
   */
  private async createInfluencer(data: Partial<InfluencerCurrent>): Promise<InfluencerCurrent> {
    const influencer = this.influencerRepository.create(data);
    return await this.influencerRepository.save(influencer);
  }

  /**
   * 更新现有达人数据
   */
  private async updateInfluencer(
    existing: InfluencerCurrent,
    newData: Partial<InfluencerCurrent>
  ): Promise<InfluencerCurrent> {
    // 合并数据，保留更完整的信息
    const merged = this.mergeInfluencerData(existing, newData);
    
    // 更新时间戳
    merged.updated_at = new Date();
    merged.last_seen_at = new Date();
    
    return await this.influencerRepository.save(merged);
  }

  /**
   * 合并达人数据
   */
  private mergeInfluencerData(
    existing: InfluencerCurrent,
    newData: Partial<InfluencerCurrent>
  ): InfluencerCurrent {
    const merged = { ...existing };

    // 更新基础信息（如果新数据更完整）
    if (newData.canonical_avatar && !existing.canonical_avatar) {
      merged.canonical_avatar = newData.canonical_avatar;
      if (newData.canonical_avatar_source !== undefined) {
        merged.canonical_avatar_source = newData.canonical_avatar_source;
      }
    }

    // 更新数值数据（使用最新的）
    if (newData.follower !== undefined) {
      merged.follower = newData.follower;
      if (newData.follower_source !== undefined) {
        merged.follower_source = newData.follower_source;
      }
    }

    if (newData.interact_rate_within_30d !== undefined) {
      merged.interact_rate_within_30d = newData.interact_rate_within_30d;
    }

    if (newData.star_index !== undefined) {
      merged.star_index = newData.star_index;
    }

    // 更新价格信息
    if (newData.price_1_20 !== undefined) merged.price_1_20 = newData.price_1_20;
    if (newData.price_20_60 !== undefined) merged.price_20_60 = newData.price_20_60;
    if (newData.price_60 !== undefined) merged.price_60 = newData.price_60;

    // 更新电商信息
    if (newData.e_commerce_enable !== undefined) {
      merged.e_commerce_enable = newData.e_commerce_enable;
    }
    if (newData.author_ecom_level) {
      merged.author_ecom_level = newData.author_ecom_level;
    }

    // 合并标签信息
    if (newData.content_theme_labels_180d && newData.content_theme_labels_180d.length > 0) {
      const existingThemes = existing.content_theme_labels_180d || [];
      const newThemes = newData.content_theme_labels_180d;
      merged.content_theme_labels_180d = [...new Set([...existingThemes, ...newThemes])];
    }

    // 更新数据质量信息
    if (newData.data_quality) {
      merged.data_quality = {
        ...existing.data_quality,
        ...newData.data_quality,
        last_update: new Date().toISOString(),
      };
    }

    return merged;
  }

  /**
   * 映射平台类型
   */
  private mapPlatform(platform: string): PlatformType {
    if (!platform) return PlatformType.OTHER;
    
    const platformLower = platform.toLowerCase();
    switch (platformLower) {
      case 'douyin':
      case '抖音':
        return PlatformType.DOUYIN;
      case 'xiaohongshu':
      case '小红书':
        return PlatformType.XIAOHONGSHU;
      case 'bilibili':
      case 'b站':
        return PlatformType.BILIBILI;
      case 'kuaishou':
      case '快手':
        return PlatformType.KUAISHOU;
      case 'weibo':
      case '微博':
        return PlatformType.WEIBO;
      default:
        return PlatformType.OTHER;
    }
  }

  /**
   * 映射性别类型
   */
  private mapGender(gender: string): GenderType {
    if (!gender) return GenderType.UNKNOWN;
    
    const genderLower = gender.toLowerCase();
    switch (genderLower) {
      case 'male':
      case '男':
      case '男性':
        return GenderType.MALE;
      case 'female':
      case '女':
      case '女性':
        return GenderType.FEMALE;
      default:
        return GenderType.UNKNOWN;
    }
  }

  /**
   * 映射达人类型
   */
  private mapAuthorType(authorType: string): AuthorTypeEnum {
    if (!authorType) return AuthorTypeEnum.INDIVIDUAL;
    
    const typeLower = authorType.toLowerCase();
    switch (typeLower) {
      case 'institution':
      case '机构':
      case '企业':
        return AuthorTypeEnum.INSTITUTION;
      case 'brand':
      case '品牌':
        return AuthorTypeEnum.BRAND;
      default:
        return AuthorTypeEnum.INDIVIDUAL;
    }
  }

  /**
   * 映射账号状态
   */
  private mapAccountStatus(status: string): AccountStatusEnum {
    if (!status) return AccountStatusEnum.ACTIVE;
    
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'inactive':
      case '不活跃':
        return AccountStatusEnum.INACTIVE;
      case 'banned':
      case '封禁':
        return AccountStatusEnum.BANNED;
      case 'suspended':
      case '暂停':
        return AccountStatusEnum.SUSPENDED;
      default:
        return AccountStatusEnum.ACTIVE;
    }
  }

  /**
   * 计算数据完整性
   */
  private calculateDataCompleteness(data: CrawlerInfluencerData): number {
    const fields = [
      'name', 'avatar', 'platform', 'gender', 'follower_count',
      'engagement_rate', 'star_index', 'location', 'pricing', 'content_themes'
    ];
    
    let filledFields = 0;
    fields.forEach(field => {
      if (data[field] !== undefined && data[field] !== null && data[field] !== '') {
        filledFields++;
      }
    });
    
    return Math.round((filledFields / fields.length) * 100);
  }

  /**
   * 清理字符串数据
   */
  private cleanString(str: string): string {
    if (!str) return '';
    return str.trim().replace(/\s+/g, ' ');
  }

  /**
   * 批量处理爬虫数据
   */
  async batchProcessInfluencerData(
    crawlerData: CrawlerInfluencerData[],
    batchSize: number = 100
  ): Promise<{
    total: number;
    success: number;
    failed: number;
    errors: string[];
  }> {
    const total = crawlerData.length;
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    this.logger.log(`开始批量处理 ${total} 条达人数据，批次大小: ${batchSize}`);

    for (let i = 0; i < crawlerData.length; i += batchSize) {
      const batch = crawlerData.slice(i, i + batchSize);
      this.logger.debug(`处理批次 ${Math.floor(i / batchSize) + 1}/${Math.ceil(total / batchSize)}`);
      
      const result = await this.processInfluencerData(batch);
      success += result.success;
      failed += result.failed;
      errors.push(...result.errors);
    }

    this.logger.log(`批量处理完成: 总计 ${total} 条，成功 ${success} 条，失败 ${failed} 条`);
    
    return { total, success, failed, errors };
  }
}