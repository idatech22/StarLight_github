import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum PlatformType {
  DOUYIN = 'douyin',
  XIAOHONGSHU = 'xiaohongshu',
  BILIBILI = 'bilibili',
  KUAISHOU = 'kuaishou',
  WEIBO = 'weibo',
  OTHER = 'other',
}

export enum GenderType {
  MALE = 'male',
  FEMALE = 'female',
  UNKNOWN = 'unknown',
}

export enum AuthorTypeEnum {
  INDIVIDUAL = 'individual',
  INSTITUTION = 'institution',
  BRAND = 'brand',
}

export enum AccountStatusEnum {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BANNED = 'banned',
  SUSPENDED = 'suspended',
}

@Entity('influencer_current')
@Index(['canonical_name'])
@Index(['main_platform'])
@Index(['follower'])
@Index(['city', 'province'])
@Index(['e_commerce_enable', 'author_ecom_level'])
@Index('idx_influencer_current_tags', { synchronize: false }) // GIN index for JSON
export class InfluencerCurrent {
  @PrimaryGeneratedColumn('uuid')
  influencer_id: string;

  // 基础信息（带来源）
  @Column({ type: 'varchar', length: 255, comment: '标准化姓名' })
  canonical_name: string;

  @Column({ type: 'text', comment: '姓名来源' })
  canonical_name_source: string;

  @Column({ type: 'text', nullable: true, comment: '标准化头像' })
  canonical_avatar: string;

  @Column({ type: 'text', nullable: true, comment: '头像来源' })
  canonical_avatar_source: string;

  @Column({
    type: 'enum',
    enum: PlatformType,
    nullable: true,
    comment: '主要平台',
  })
  main_platform: PlatformType;

  @Column({
    type: 'enum',
    enum: GenderType,
    default: GenderType.UNKNOWN,
    comment: '性别',
  })
  gender: GenderType;

  @Column({ type: 'text', nullable: true, comment: '性别来源' })
  gender_source: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '城市' })
  city: string;

  @Column({ type: 'text', nullable: true, comment: '城市来源' })
  city_source: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '省份' })
  province: string;

  @Column({ type: 'text', nullable: true, comment: '省份来源' })
  province_source: string;

  @Column({
    type: 'enum',
    enum: AuthorTypeEnum,
    default: AuthorTypeEnum.INDIVIDUAL,
    comment: '达人类型',
  })
  author_type: AuthorTypeEnum;

  @Column({ type: 'text', nullable: true, comment: '达人类型来源' })
  author_type_source: string;

  @Column({
    type: 'enum',
    enum: AccountStatusEnum,
    default: AccountStatusEnum.ACTIVE,
    comment: '账号状态',
  })
  account_status: AccountStatusEnum;

  @Column({ type: 'smallint', default: 0, comment: '达人等级' })
  author_level: number;

  // 粉丝相关指标
  @Column({ type: 'bigint', nullable: true, comment: '粉丝数' })
  follower: number;

  @Column({ type: 'text', nullable: true, comment: '粉丝数来源' })
  follower_source: string;

  @Column({ type: 'bigint', nullable: true, comment: '15天粉丝增长数' })
  fans_increment_within_15d: number;

  @Column({ type: 'bigint', nullable: true, comment: '30天粉丝增长数' })
  fans_increment_within_30d: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 10,
    nullable: true,
    comment: '15天粉丝增长率',
  })
  fans_increment_rate_within_15d: number;

  // 互动相关指标
  @Column({
    type: 'decimal',
    precision: 20,
    scale: 10,
    nullable: true,
    comment: '30天互动率',
  })
  interact_rate_within_30d: number;

  @Column({ type: 'bigint', nullable: true, comment: '30天互动中位数' })
  interaction_median_30d: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 10,
    nullable: true,
    comment: '30天播放完成率',
  })
  play_over_rate_within_30d: number;

  @Column({ type: 'bigint', nullable: true, comment: '30天播放量中位数' })
  vv_median_30d: number;

  // 星图相关指标
  @Column({ type: 'bigint', nullable: true, comment: '30天内星图视频数量' })
  star_item_count_within_30d: number;

  @Column({ type: 'bigint', nullable: true, comment: '90天星图视频总数' })
  star_video_cnt_90d: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 10,
    nullable: true,
    comment: '90天星图视频互动率',
  })
  star_video_interact_rate_90d: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 10,
    nullable: true,
    comment: '90天星图视频完播率',
  })
  star_video_finish_vv_rate_90d: number;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '90天星图视频播放中位数',
  })
  star_video_median_vv_90d: number;

  // 内容和标签
  @Column({ type: 'json', nullable: true, comment: '180天内容主题标签' })
  content_theme_labels_180d: string[];

  @Column({ type: 'json', nullable: true, comment: '标签关系' })
  tags_relation: any;

  // 报价信息
  @Column({
    type: 'decimal',
    precision: 20,
    scale: 4,
    nullable: true,
    comment: '1-20秒视频报价',
  })
  price_1_20: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 4,
    nullable: true,
    comment: '20-60秒视频报价',
  })
  price_20_60: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 4,
    nullable: true,
    comment: '60秒以上视频报价',
  })
  price_60: number;

  @Column({ type: 'text', nullable: true, comment: '指派任务价格列表' })
  assign_task_price_list: string;

  // 预期指标
  @Column({ type: 'bigint', nullable: true, comment: '预期播放量' })
  expected_play_num: number;

  @Column({ type: 'bigint', nullable: true, comment: '预期自然播放量' })
  expected_natural_play_num: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 10,
    nullable: true,
    comment: '星图指数',
  })
  star_index: number;

  // CPM相关指标
  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '1-20秒预期CPM',
  })
  prospective_1_20_cpm: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '20-60秒预期CPM',
  })
  prospective_20_60_cpm: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '60秒以上预期CPM',
  })
  prospective_60_cpm: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '推广1-20秒预期CPM',
  })
  promotion_prospective_1_20_cpm: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '推广20-60秒预期CPM',
  })
  promotion_prospective_20_60_cpm: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '推广60秒以上预期CPM',
  })
  promotion_prospective_60_cpm: number;

  @Column({ type: 'bigint', nullable: true, comment: '推广预期播放量' })
  promotion_prospective_vv: number;

  // 电商相关
  @Column({ type: 'boolean', default: false, comment: '是否开通电商功能' })
  e_commerce_enable: boolean;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: '电商等级' })
  author_ecom_level: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '30天GMV范围' })
  ecom_gmv_30d_range: string;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: true,
    comment: '30天平均订单价值范围',
  })
  ecom_avg_order_value_30d_range: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '30天毛利率范围' })
  ecom_gpm_30d_range: string;

  @Column({ type: 'bigint', nullable: true, comment: '30天带货视频数' })
  ecom_video_product_num_30d: number;

  @Column({ type: 'bigint', nullable: true, comment: '30天星图带货视频数' })
  star_ecom_video_num_30d: number;

  // 链接相关指数
  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '链接转化指数',
  })
  link_convert_index: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '行业链接转化指数',
  })
  link_convert_index_by_industry: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '购物指数',
  })
  link_shopping_index: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '传播指数',
  })
  link_spread_index: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '行业传播指数',
  })
  link_spread_index_by_industry: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '链接星图指数',
  })
  link_star_index: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '行业链接星图指数',
  })
  link_star_index_by_industry: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '行业推荐指数',
  })
  link_recommend_index_by_industry: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 6,
    nullable: true,
    comment: '搜索后观看指数',
  })
  search_after_view_index_by_industry: number;

  // 达人特征标识
  @Column({ type: 'boolean', default: false, comment: '是否优质达人' })
  is_excellent_author: boolean;

  @Column({ type: 'boolean', default: false, comment: '星图优质达人' })
  star_excellent_author: boolean;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: '头像框图标' })
  author_avatar_frame_icon: string;

  @Column({ type: 'boolean', default: false, comment: '是否黑马达人' })
  is_black_horse_author: boolean;

  @Column({ type: 'boolean', default: false, comment: '是否共创达人' })
  is_cocreate_author: boolean;

  @Column({ type: 'boolean', default: false, comment: '是否CPM项目达人' })
  is_cpm_project_author: boolean;

  @Column({ type: 'boolean', default: false, comment: '是否短剧达人' })
  is_short_drama: boolean;

  @Column({ type: 'boolean', default: false, comment: '星图私信达人' })
  star_whispers_author: boolean;

  @Column({ type: 'boolean', default: false, comment: '本地低门槛达人' })
  local_lower_threshold_author: boolean;

  // 其他指标
  @Column({
    type: 'decimal',
    precision: 20,
    scale: 10,
    nullable: true,
    comment: '爆文率',
  })
  burst_text_rate: number;

  @Column({ type: 'bigint', nullable: true, comment: '品牌提升播放量' })
  brand_boost_vv: number;

  @Column({ type: 'boolean', default: false, comment: '视频品牌提升' })
  video_brand_boost: boolean;

  @Column({ type: 'bigint', nullable: true, comment: '视频品牌提升播放量' })
  video_brand_boost_vv: number;

  @Column({ type: 'smallint', nullable: true, comment: '预期CPA3等级' })
  expected_cpa3_level: number;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: '游戏类型' })
  game_type: string;

  // 组件相关指标
  @Column({
    type: 'bigint',
    nullable: true,
    comment: '90天组件安装完成数',
  })
  star_component_install_finish_cnt_90d: number;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '90天组件链接点击数',
  })
  star_component_link_click_cnt_90d: number;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '90天视频安装>=1次数',
  })
  star_video_install_ge_1_cnt_90d: number;

  // 视频数据（JSON 保留）
  @Column({ type: 'json', nullable: true, comment: '最近10个视频数据' })
  last_10_items: any;

  @Column({ type: 'json', nullable: true, comment: '热门视频数据' })
  items: any;

  @Column({ type: 'json', nullable: true, comment: '任务信息' })
  task_infos: any;

  // 向量化预留
  @Column({ type: 'text', nullable: true, comment: 'Embedding版本' })
  embedding_version: string;

  @Column({ type: 'uuid', nullable: true, comment: 'Embedding ID' })
  embedding_id: string;

  // 元数据
  @Column({ type: 'json', nullable: true, comment: '数据质量信息' })
  data_quality: any;

  @Column({
    type: 'timestamp',
    nullable: true,
    comment: '最后见到时间',
  })
  last_seen_at: Date;

  @Column({ type: 'uuid', nullable: true, comment: '最后摄取ID' })
  last_ingest_id: string;

  @CreateDateColumn({ type: 'timestamp', comment: '创建时间' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', comment: '更新时间' })
  updated_at: Date;
}