import { Injectable } from '@nestjs/common';
import {
  InfluencerCurrent,
  PlatformType,
  GenderType,
  AuthorTypeEnum,
  AccountStatusEnum,
} from '../database/entities/influencer-current.entity';
import {
  CrawlTask,
  TaskStatus,
  TaskType,
  TaskPriority,
} from '../database/entities/crawl-task.entity';

@Injectable()
export class DataFactoryService {
  private readonly cities = [
    '北京', '上海', '广州', '深圳', '杭州', '南京', '成都', '武汉', 
    '西安', '重庆', '天津', '苏州', '长沙', '郑州', '青岛', '大连',
    '宁波', '厦门', '福州', '沈阳', '济南', '合肥', '昆明', '兰州'
  ];

  private readonly provinces = [
    '北京市', '上海市', '广东省', '浙江省', '江苏省', '四川省', 
    '湖北省', '陕西省', '重庆市', '天津市', '湖南省', '河南省',
    '山东省', '辽宁省', '福建省', '安徽省', '云南省', '甘肃省'
  ];

  private readonly nicknames = [
    '小仙女', '潮流达人', '美食探店', '旅行日记', '时尚博主',
    '健身教练', '化妆师', '摄影师', '音乐人', '舞蹈老师',
    '搞笑博主', '知识分享', '生活记录', '萌宠日常', '手工制作',
    '游戏解说', '科技评测', '读书分享', '育儿经验', '职场干货'
  ];

  private readonly contentThemes = [
    '美妆护肤', '时尚穿搭', '美食探店', '旅行攻略', '健身运动',
    '生活vlog', '搞笑娱乐', '知识科普', '萌宠日常', '手工DIY',
    '游戏娱乐', '科技数码', '读书分享', '音乐舞蹈', '职场干货',
    '育儿亲子', '家居装修', '汽车评测', '投资理财', '情感故事'
  ];

  /**
   * 生成随机整数
   */
  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * 生成随机浮点数
   */
  private randomFloat(min: number, max: number, decimals: number = 2): number {
    return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
  }

  /**
   * 从数组中随机选择元素
   */
  private randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * 从数组中随机选择多个元素
   */
  private randomChoices<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  /**
   * 生成随机日期
   */
  private randomDate(start: Date, end: Date): Date {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  /**
   * 生成单个模拟达人数据
   */
  generateInfluencerData(): Partial<InfluencerCurrent> {
    const platform = this.randomChoice(Object.values(PlatformType));
    const gender = this.randomChoice(Object.values(GenderType));
    const city = this.randomChoice(this.cities);
    const province = this.randomChoice(this.provinces);
    const nickname = this.randomChoice(this.nicknames);
    const follower = this.randomInt(1000, 10000000);
    
    // 根据粉丝数生成相应的互动数据
    const interactRate = this.randomFloat(0.01, 0.15, 4);
    const playOverRate = this.randomFloat(0.3, 0.8, 4);
    
    // 生成价格数据（根据粉丝数调整）
    const basePrice = Math.max(500, follower * 0.001);
    const price1_20 = this.randomFloat(basePrice * 0.8, basePrice * 1.2, 2);
    const price20_60 = this.randomFloat(basePrice * 1.2, basePrice * 1.8, 2);
    const price60 = this.randomFloat(basePrice * 1.5, basePrice * 2.5, 2);

    // 生成内容主题标签
    const themeCount = this.randomInt(2, 5);
    const contentThemes = this.randomChoices(this.contentThemes, themeCount);

    return {
      canonical_name: `${nickname}_${this.randomInt(1000, 9999)}`,
      canonical_name_source: 'mock_data',
      canonical_avatar: `https://picsum.photos/200/200?random=${this.randomInt(1, 1000)}`,
      canonical_avatar_source: 'mock_data',
      main_platform: platform,
      gender: gender,
      gender_source: 'mock_data',
      city: city,
      city_source: 'mock_data',
      province: province,
      province_source: 'mock_data',
      author_type: this.randomChoice(Object.values(AuthorTypeEnum)),
      author_type_source: 'mock_data',
      account_status: AccountStatusEnum.ACTIVE,
      author_level: this.randomInt(1, 10),
      
      // 粉丝相关
      follower: follower,
      follower_source: 'mock_data',
      fans_increment_within_15d: this.randomInt(-1000, follower * 0.05),
      fans_increment_within_30d: this.randomInt(-2000, follower * 0.1),
      fans_increment_rate_within_15d: this.randomFloat(-0.05, 0.15, 4),
      
      // 互动相关
      interact_rate_within_30d: interactRate,
      interaction_median_30d: Math.floor(follower * interactRate * 0.1),
      play_over_rate_within_30d: playOverRate,
      vv_median_30d: Math.floor(follower * 0.3),
      
      // 星图相关
      star_item_count_within_30d: this.randomInt(0, 20),
      star_video_cnt_90d: this.randomInt(0, 50),
      star_video_interact_rate_90d: this.randomFloat(0.01, 0.2, 4),
      star_video_finish_vv_rate_90d: this.randomFloat(0.2, 0.9, 4),
      star_video_median_vv_90d: Math.floor(follower * 0.2),
      
      // 内容和标签
      content_theme_labels_180d: contentThemes,
      tags_relation: {
        primary_tags: contentThemes.slice(0, 2),
        secondary_tags: contentThemes.slice(2),
        confidence_scores: contentThemes.map(() => this.randomFloat(0.6, 0.95, 2))
      },
      
      // 报价信息
      price_1_20: price1_20,
      price_20_60: price20_60,
      price_60: price60,
      assign_task_price_list: JSON.stringify({
        '1-20s': price1_20,
        '20-60s': price20_60,
        '60s+': price60
      }),
      
      // 预期指标
      expected_play_num: Math.floor(follower * this.randomFloat(0.1, 0.5)),
      expected_natural_play_num: Math.floor(follower * this.randomFloat(0.05, 0.3)),
      star_index: this.randomFloat(60, 95, 2),
      
      // CPM相关
      prospective_1_20_cpm: this.randomFloat(5, 50, 2),
      prospective_20_60_cpm: this.randomFloat(8, 60, 2),
      prospective_60_cpm: this.randomFloat(10, 80, 2),
      promotion_prospective_1_20_cpm: this.randomFloat(8, 70, 2),
      promotion_prospective_20_60_cpm: this.randomFloat(12, 90, 2),
      promotion_prospective_60_cpm: this.randomFloat(15, 120, 2),
      promotion_prospective_vv: Math.floor(follower * this.randomFloat(0.2, 0.6)),
      
      // 电商相关
      e_commerce_enable: Math.random() > 0.3,
      author_ecom_level: this.randomChoice(['初级', '中级', '高级', '专家']),
      ecom_gmv_30d_range: `${this.randomInt(1, 100)}万-${this.randomInt(100, 500)}万`,
      ecom_avg_order_value_30d_range: `${this.randomInt(50, 200)}-${this.randomInt(200, 800)}`,
      ecom_gpm_30d_range: `${this.randomInt(10, 30)}%-${this.randomInt(30, 60)}%`,
      ecom_video_product_num_30d: this.randomInt(0, 30),
      star_ecom_video_num_30d: this.randomInt(0, 15),
      
      // 链接相关指数
      link_convert_index: this.randomFloat(0.1, 10, 2),
      link_convert_index_by_industry: this.randomFloat(0.1, 10, 2),
      link_shopping_index: this.randomFloat(0.1, 10, 2),
      link_spread_index: this.randomFloat(0.1, 10, 2),
      link_spread_index_by_industry: this.randomFloat(0.1, 10, 2),
      link_star_index: this.randomFloat(0.1, 10, 2),
      link_star_index_by_industry: this.randomFloat(0.1, 10, 2),
      link_recommend_index_by_industry: this.randomFloat(0.1, 10, 2),
      search_after_view_index_by_industry: this.randomFloat(0.1, 10, 2),
      
      // 达人特征
      is_excellent_author: Math.random() > 0.7,
      star_excellent_author: Math.random() > 0.8,
      author_avatar_frame_icon: Math.random() > 0.9 ? 'vip_frame' : undefined,
      is_black_horse_author: Math.random() > 0.85,
      is_cocreate_author: Math.random() > 0.9,
      is_cpm_project_author: Math.random() > 0.8,
      is_short_drama: Math.random() > 0.95,
      star_whispers_author: Math.random() > 0.85,
      local_lower_threshold_author: Math.random() > 0.7,
      
      // 其他指标
      burst_text_rate: this.randomFloat(0.01, 0.3, 4),
      brand_boost_vv: Math.floor(follower * this.randomFloat(0.1, 0.4)),
      video_brand_boost: Math.random() > 0.6,
      video_brand_boost_vv: Math.floor(follower * this.randomFloat(0.05, 0.2)),
      expected_cpa3_level: this.randomInt(1, 5),
      game_type: this.randomChoice(['休闲游戏', '策略游戏', '角色扮演', '竞技游戏', '模拟游戏']),
      
      // 组件相关
      star_component_install_finish_cnt_90d: this.randomInt(0, 1000),
      star_component_link_click_cnt_90d: this.randomInt(0, 5000),
      star_video_install_ge_1_cnt_90d: this.randomInt(0, 100),
      
      // 视频数据
      last_10_items: this.generateVideoData(10),
      items: this.generateVideoData(5),
      task_infos: this.generateTaskInfos(),
      
      // 元数据
      embedding_version: 'v1.0',
      data_quality: {
        completeness: this.randomFloat(0.8, 1.0, 2),
        accuracy: this.randomFloat(0.85, 1.0, 2),
        freshness: this.randomFloat(0.7, 1.0, 2)
      },
      last_seen_at: this.randomDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), new Date()),
    };
  }

  /**
   * 生成视频数据
   */
  private generateVideoData(count: number): any[] {
    const videos: any[] = [];
    for (let i = 0; i < count; i++) {
      videos.push({
        video_id: `video_${this.randomInt(100000, 999999)}`,
        title: `精彩视频${i + 1}`,
        play_count: this.randomInt(1000, 1000000),
        like_count: this.randomInt(100, 50000),
        comment_count: this.randomInt(10, 5000),
        share_count: this.randomInt(5, 1000),
        duration: this.randomInt(15, 180),
        publish_time: this.randomDate(new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), new Date()),
        tags: this.randomChoices(this.contentThemes, this.randomInt(1, 3))
      });
    }
    return videos;
  }

  /**
   * 生成任务信息
   */
  private generateTaskInfos(): any {
    return {
      total_tasks: this.randomInt(0, 50),
      completed_tasks: this.randomInt(0, 30),
      success_rate: this.randomFloat(0.7, 0.95, 2),
      avg_completion_time: this.randomInt(24, 168), // 小时
      last_task_date: this.randomDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), new Date())
    };
  }

  /**
   * 批量生成达人数据
   */
  generateBatchInfluencerData(count: number): Partial<InfluencerCurrent>[] {
    const data: Partial<InfluencerCurrent>[] = [];
    for (let i = 0; i < count; i++) {
      data.push(this.generateInfluencerData());
    }
    return data;
  }

  /**
   * 生成爬取任务数据
   */
  generateCrawlTaskData(): Partial<CrawlTask> {
    const taskTypes = Object.values(TaskType);
    const taskType = this.randomChoice(taskTypes);
    
    return {
      task_name: `${taskType}_${Date.now()}`,
      task_type: taskType,
      status: this.randomChoice(Object.values(TaskStatus)),
      priority: this.randomChoice(Object.values(TaskPriority)),
      description: `模拟${taskType}任务`,
      config: {
        batch_size: this.randomInt(100, 1000),
        timeout: this.randomInt(30, 300),
        retry_interval: this.randomInt(5, 60),
        target_platform: this.randomChoice(Object.values(PlatformType))
      },
      progress: {
        total: this.randomInt(100, 1000),
        completed: this.randomInt(0, 500),
        failed: this.randomInt(0, 50),
        percentage: this.randomFloat(0, 100, 1)
      },
      executor: 'mock_crawler',
      retry_count: this.randomInt(0, 3),
      max_retries: 3,
      created_by: 'system'
    };
  }

  /**
   * 批量生成爬取任务数据
   */
  generateBatchCrawlTaskData(count: number): Partial<CrawlTask>[] {
    const data: Partial<CrawlTask>[] = [];
    for (let i = 0; i < count; i++) {
      data.push(this.generateCrawlTaskData());
    }
    return data;
  }
}