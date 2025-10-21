import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('influencer_authors')
@Index(['nick_name'])
@Index(['follower'])
@Index(['star_index'])
@Index(['city', 'province'])
@Index(['author_type'])
@Index(['crawled_at'])
export class InfluencerAuthor {
  @PrimaryColumn({ type: 'bigint', comment: '达人唯一ID' })
  star_id: string;

  @Column({ type: 'varchar', length: 500, comment: '昵称' })
  nick_name: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '核心用户ID' })
  core_user_id: string;

  @Column({ type: 'text', nullable: true, comment: '头像链接URL' })
  avatar_uri: string;

  @Column({ type: 'smallint', nullable: true, comment: '性别(1=男,2=女)' })
  gender: number;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '城市' })
  city: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '省份' })
  province: string;

  @Column({ type: 'smallint', nullable: true, comment: '达人类型(1=个人,3=机构)' })
  author_type: number;

  @Column({ type: 'smallint', nullable: true, comment: '账号状态' })
  account_status: number;

  @Column({ type: 'smallint', default: 0, comment: '达人等级' })
  author_level: number;

  @Column({ type: 'bigint', default: 0, comment: '粉丝总数' })
  follower: number;

  @Column({ type: 'bigint', default: 0, comment: '15天粉丝增长数' })
  fans_increment_within_15d: number;

  @Column({ type: 'bigint', default: 0, comment: '30天粉丝增长数' })
  fans_increment_within_30d: number;

  @Column({ type: 'decimal', precision: 20, scale: 10, default: 0, comment: '15天粉丝增长率' })
  fans_increment_rate_within_15d: number;

  @Column({ type: 'decimal', precision: 20, scale: 10, default: 0, comment: '30天互动率' })
  interact_rate_within_30d: number;

  @Column({ type: 'bigint', default: 0, comment: '30天互动中位数' })
  interaction_median_30d: number;

  @Column({ type: 'decimal', precision: 20, scale: 10, default: 0, comment: '30天播放完成率' })
  play_over_rate_within_30d: number;

  @Column({ type: 'bigint', default: 0, comment: '30天播放量中位数' })
  vv_median_30d: number;

  @Column({ type: 'bigint', default: 0, comment: '30天内星图视频数量' })
  star_item_count_within_30d: number;

  @Column({ type: 'bigint', default: 0, comment: '90天星图视频总数' })
  star_video_cnt_90d: number;

  @Column({ type: 'decimal', precision: 20, scale: 10, default: 0, comment: '90天星图视频互动率' })
  star_video_interact_rate_90d: number;

  @Column({ type: 'decimal', precision: 20, scale: 10, default: 0, comment: '90天星图视频完播率' })
  star_video_finish_vv_rate_90d: number;

  @Column({ type: 'bigint', default: 0, comment: '90天星图视频播放中位数' })
  star_video_median_vv_90d: number;

  @Column({ type: 'text', nullable: true, comment: '180天内容主题标签JSON字符串' })
  content_theme_labels_180d: string;

  @Column({ type: 'text', nullable: true, comment: '达人标签关系JSON字符串' })
  tags_relation: string;

  @Column({ type: 'decimal', precision: 20, scale: 4, default: 0, comment: '1-20秒视频报价' })
  price_1_20: number;

  @Column({ type: 'decimal', precision: 20, scale: 4, default: 0, comment: '20-60秒视频报价' })
  price_20_60: number;

  @Column({ type: 'decimal', precision: 20, scale: 4, default: 0, comment: '60秒以上视频报价' })
  price_60: number;

  @Column({ type: 'varchar', length: 1000, nullable: true, comment: '指派任务价格区间' })
  assign_task_price_list: string;

  @Column({ type: 'bigint', default: 0, comment: '预期播放量' })
  expected_play_num: number;

  @Column({ type: 'bigint', default: 0, comment: '预期自然播放量' })
  expected_natural_play_num: number;

  @Column({ type: 'decimal', precision: 20, scale: 10, default: 0, comment: '星图指数' })
  star_index: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '1-20秒预期CPM' })
  prospective_1_20_cpm: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '20-60秒预期CPM' })
  prospective_20_60_cpm: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '60秒以上预期CPM' })
  prospective_60_cpm: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '推广1-20秒预期CPM' })
  promotion_prospective_1_20_cpm: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '推广20-60秒预期CPM' })
  promotion_prospective_20_60_cpm: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '推广60秒以上预期CPM' })
  promotion_prospective_60_cpm: number;

  @Column({ type: 'bigint', default: 0, comment: '推广预期播放量' })
  promotion_prospective_vv: number;

  @Column({ type: 'smallint', default: 0, comment: '是否开通电商功能' })
  e_commerce_enable: number;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: '电商等级(L1-L6)' })
  author_ecom_level: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '30天GMV范围' })
  ecom_gmv_30d_range: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '30天平均订单价值' })
  ecom_avg_order_value_30d_range: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '30天毛利率范围' })
  ecom_gpm_30d_range: string;

  @Column({ type: 'bigint', default: 0, comment: '30天带货视频数' })
  ecom_video_product_num_30d: number;

  @Column({ type: 'bigint', default: 0, comment: '30天星图带货视频数' })
  star_ecom_video_num_30d: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '链接转化指数' })
  link_convert_index: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '行业链接转化指数' })
  link_convert_index_by_industry: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '购物指数' })
  link_shopping_index: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '传播指数' })
  link_spread_index: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '行业传播指数' })
  link_spread_index_by_industry: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '链接星图指数' })
  link_star_index: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '行业链接星图指数' })
  link_star_index_by_industry: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '行业推荐指数' })
  link_recommend_index_by_industry: number;

  @Column({ type: 'decimal', precision: 20, scale: 6, default: 0, comment: '搜索后观看指数' })
  search_after_view_index_by_industry: number;

  @Column({ type: 'smallint', default: 0, comment: '是否优质达人' })
  is_excellenct_author: number;

  @Column({ type: 'smallint', default: 0, comment: '星图优质达人标识' })
  star_excellent_author: number;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: '头像框等级' })
  author_avatar_frame_icon: string;

  @Column({ type: 'smallint', default: 0, comment: '是否黑马达人' })
  is_black_horse_author: number;

  @Column({ type: 'smallint', default: 0, comment: '是否共创达人' })
  is_cocreate_author: number;

  @Column({ type: 'smallint', default: 0, comment: '是否CPM项目达人' })
  is_cpm_project_author: number;

  @Column({ type: 'smallint', default: 0, comment: '是否短剧达人' })
  is_short_drama: number;

  @Column({ type: 'smallint', default: 0, comment: '星图私信达人' })
  star_whispers_author: number;

  @Column({ type: 'smallint', default: 0, comment: '本地低门槛达人' })
  local_lower_threshold_author: number;

  @Column({ type: 'decimal', precision: 20, scale: 10, default: 0, comment: '爆文率' })
  burst_text_rate: number;

  @Column({ type: 'bigint', default: 0, comment: '品牌提升播放量' })
  brand_boost_vv: number;

  @Column({ type: 'smallint', default: 0, comment: '视频品牌提升' })
  video_brand_boost: number;

  @Column({ type: 'bigint', default: 0, comment: '视频品牌提升播放量' })
  video_brand_boost_vv: number;

  @Column({ type: 'smallint', default: 0, comment: '预期CPA3等级' })
  expected_cpa3_level: number;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: '游戏类型' })
  game_type: string;

  @Column({ type: 'bigint', default: 0, comment: '90天组件安装完成数' })
  star_component_install_finish_cnt_90d: number;

  @Column({ type: 'bigint', default: 0, comment: '90天组件链接点击数' })
  star_component_link_click_cnt_90d: number;

  @Column({ type: 'bigint', default: 0, comment: '90天视频安装>=1次数' })
  star_video_install_ge_1_cnt_90d: number;

  @Column({ type: 'text', nullable: true, comment: '最近10个视频详细数据JSON字符串' })
  last_10_items: string;

  @Column({ type: 'text', nullable: true, comment: '热门视频列表JSON字符串' })
  items: string;

  @Column({ type: 'text', nullable: true, comment: '任务信息和价格列表JSON字符串' })
  task_infos: string;

  @Column({ type: 'date', comment: '爬取日期' })
  crawled_at: Date;

  @Column({ type: 'bigint', default: 0, comment: '来源页码' })
  page_num: number;

  @Column({ type: 'varchar', length: 2000, nullable: true, comment: '来源URL' })
  source_url: string;

  @CreateDateColumn({ comment: '创建时间' })
  created_at: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updated_at: Date;
}