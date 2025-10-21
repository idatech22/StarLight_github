import { IsString, IsOptional, IsNumber, IsDateString, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateInfluencerDto {
  @ApiProperty({ description: '达人唯一ID' })
  @IsString()
  star_id: string;

  @ApiProperty({ description: '昵称' })
  @IsString()
  nick_name: string;

  @ApiPropertyOptional({ description: '核心用户ID' })
  @IsOptional()
  @IsString()
  core_user_id?: string;

  @ApiPropertyOptional({ description: '头像链接URL' })
  @IsOptional()
  @IsString()
  avatar_uri?: string;

  @ApiPropertyOptional({ description: '性别(1=男,2=女)' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2)
  gender?: number;

  @ApiPropertyOptional({ description: '城市' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: '省份' })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional({ description: '达人类型(1=个人,3=机构)' })
  @IsOptional()
  @IsInt()
  author_type?: number;

  @ApiPropertyOptional({ description: '账号状态' })
  @IsOptional()
  @IsInt()
  author_status?: number;

  @ApiPropertyOptional({ description: '达人等级' })
  @IsOptional()
  @IsInt()
  @Min(0)
  grade?: number;

  @ApiPropertyOptional({ description: '粉丝总数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  follower?: number;

  @ApiPropertyOptional({ description: '15天粉丝增长数' })
  @IsOptional()
  @IsNumber()
  fans_increment_within_15d?: number;

  @ApiPropertyOptional({ description: '30天粉丝增长数' })
  @IsOptional()
  @IsNumber()
  fans_increment_within_30d?: number;

  @ApiPropertyOptional({ description: '15天粉丝增长率' })
  @IsOptional()
  @IsNumber()
  fans_increment_rate_within_15d?: number;

  @ApiPropertyOptional({ description: '30天互动率' })
  @IsOptional()
  @IsNumber()
  interact_rate_within_30d?: number;

  @ApiPropertyOptional({ description: '30天互动中位数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  interaction_median_30d?: number;

  @ApiPropertyOptional({ description: '30天播放完成率' })
  @IsOptional()
  @IsNumber()
  play_over_rate_within_30d?: number;

  @ApiPropertyOptional({ description: '30天播放量中位数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  vv_median_30d?: number;

  @ApiPropertyOptional({ description: '30天内星图视频数量' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  star_item_count_within_30d?: number;

  @ApiPropertyOptional({ description: '90天星图视频总数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  star_video_cnt_90d?: number;

  @ApiPropertyOptional({ description: '90天星图视频互动率' })
  @IsOptional()
  @IsNumber()
  star_video_interact_rate_90d?: number;

  @ApiPropertyOptional({ description: '90天星图视频完播率' })
  @IsOptional()
  @IsNumber()
  star_video_finish_vv_rate_90d?: number;

  @ApiPropertyOptional({ description: '90天星图视频播放中位数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  star_video_median_vv_90d?: number;

  @ApiPropertyOptional({ description: '180天内容主题标签JSON字符串' })
  @IsOptional()
  @IsString()
  content_theme_labels_180d?: string;

  @ApiPropertyOptional({ description: '达人标签关系JSON字符串' })
  @IsOptional()
  @IsString()
  tags_relation?: string;

  @ApiPropertyOptional({ description: '1-20秒视频报价' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price_1_20?: number;

  @ApiPropertyOptional({ description: '20-60秒视频报价' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price_20_60?: number;

  @ApiPropertyOptional({ description: '60秒以上视频报价' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price_60?: number;

  @ApiPropertyOptional({ description: '指派任务价格区间' })
  @IsOptional()
  @IsString()
  assign_task_price_list?: string;

  @ApiPropertyOptional({ description: '预期播放量' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  expected_play_num?: number;

  @ApiPropertyOptional({ description: '预期自然播放量' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  expected_natural_play_num?: number;

  @ApiPropertyOptional({ description: '星图指数' })
  @IsOptional()
  @IsNumber()
  star_index?: number;

  @ApiPropertyOptional({ description: '1-20秒预期CPM' })
  @IsOptional()
  @IsNumber()
  prospective_1_20_cpm?: number;

  @ApiPropertyOptional({ description: '20-60秒预期CPM' })
  @IsOptional()
  @IsNumber()
  prospective_20_60_cpm?: number;

  @ApiPropertyOptional({ description: '60秒以上预期CPM' })
  @IsOptional()
  @IsNumber()
  prospective_60_cpm?: number;

  @ApiPropertyOptional({ description: '推广1-20秒预期CPM' })
  @IsOptional()
  @IsNumber()
  promotion_prospective_1_20_cpm?: number;

  @ApiPropertyOptional({ description: '推广20-60秒预期CPM' })
  @IsOptional()
  @IsNumber()
  promotion_prospective_20_60_cpm?: number;

  @ApiPropertyOptional({ description: '推广60秒以上预期CPM' })
  @IsOptional()
  @IsNumber()
  promotion_prospective_60_cpm?: number;

  @ApiPropertyOptional({ description: '推广预期播放量' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  promotion_prospective_vv?: number;

  @ApiPropertyOptional({ description: '是否开通电商功能' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  e_commerce_enable?: number;

  @ApiPropertyOptional({ description: '电商等级(L1-L6)' })
  @IsOptional()
  @IsString()
  author_ecom_level?: string;

  @ApiPropertyOptional({ description: '30天GMV范围' })
  @IsOptional()
  @IsString()
  ecom_gmv_30d_range?: string;

  @ApiPropertyOptional({ description: '30天平均订单价值' })
  @IsOptional()
  @IsString()
  ecom_avg_order_value_30d_range?: string;

  @ApiPropertyOptional({ description: '30天毛利率范围' })
  @IsOptional()
  @IsString()
  ecom_gpm_30d_range?: string;

  @ApiPropertyOptional({ description: '30天带货视频数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  ecom_video_product_num_30d?: number;

  @ApiPropertyOptional({ description: '30天星图带货视频数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  star_ecom_video_num_30d?: number;

  @ApiPropertyOptional({ description: '链接转化指数' })
  @IsOptional()
  @IsNumber()
  link_convert_index?: number;

  @ApiPropertyOptional({ description: '行业链接转化指数' })
  @IsOptional()
  @IsNumber()
  link_convert_index_by_industry?: number;

  @ApiPropertyOptional({ description: '购物指数' })
  @IsOptional()
  @IsNumber()
  link_shopping_index?: number;

  @ApiPropertyOptional({ description: '传播指数' })
  @IsOptional()
  @IsNumber()
  link_spread_index?: number;

  @ApiPropertyOptional({ description: '行业传播指数' })
  @IsOptional()
  @IsNumber()
  link_spread_index_by_industry?: number;

  @ApiPropertyOptional({ description: '链接星图指数' })
  @IsOptional()
  @IsNumber()
  link_star_index?: number;

  @ApiPropertyOptional({ description: '行业链接星图指数' })
  @IsOptional()
  @IsNumber()
  link_star_index_by_industry?: number;

  @ApiPropertyOptional({ description: '行业推荐指数' })
  @IsOptional()
  @IsNumber()
  link_recommend_index_by_industry?: number;

  @ApiPropertyOptional({ description: '搜索后观看指数' })
  @IsOptional()
  @IsNumber()
  search_after_view_index_by_industry?: number;

  @ApiPropertyOptional({ description: '是否优质达人' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  is_excellenct_author?: number;

  @ApiPropertyOptional({ description: '星图优质达人标识' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  star_excellent_author?: number;

  @ApiPropertyOptional({ description: '头像框等级' })
  @IsOptional()
  @IsString()
  author_avatar_frame_icon?: string;

  @ApiPropertyOptional({ description: '是否黑马达人' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  is_black_horse_author?: number;

  @ApiPropertyOptional({ description: '是否共创达人' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  is_cocreate_author?: number;

  @ApiPropertyOptional({ description: '是否CPM项目达人' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  is_cpm_project_author?: number;

  @ApiPropertyOptional({ description: '是否短剧达人' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  is_short_drama?: number;

  @ApiPropertyOptional({ description: '星图私信达人' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  star_whispers_author?: number;

  @ApiPropertyOptional({ description: '本地低门槛达人' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  local_lower_threshold_author?: number;

  @ApiPropertyOptional({ description: '爆文率' })
  @IsOptional()
  @IsNumber()
  burst_text_rate?: number;

  @ApiPropertyOptional({ description: '品牌提升播放量' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  brand_boost_vv?: number;

  @ApiPropertyOptional({ description: '视频品牌提升' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  video_brand_boost?: number;

  @ApiPropertyOptional({ description: '视频品牌提升播放量' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  video_brand_boost_vv?: number;

  @ApiPropertyOptional({ description: '预期CPA3等级' })
  @IsOptional()
  @IsInt()
  @Min(0)
  expected_cpa3_level?: number;

  @ApiPropertyOptional({ description: '游戏类型' })
  @IsOptional()
  @IsString()
  game_type?: string;

  @ApiPropertyOptional({ description: '90天组件安装完成数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  star_component_install_finish_cnt_90d?: number;

  @ApiPropertyOptional({ description: '90天组件链接点击数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  star_component_link_click_cnt_90d?: number;

  @ApiPropertyOptional({ description: '90天视频安装>=1次数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  star_video_install_ge_1_cnt_90d?: number;

  @ApiPropertyOptional({ description: '最近10个视频详细数据JSON字符串' })
  @IsOptional()
  @IsString()
  last_10_items?: string;

  @ApiPropertyOptional({ description: '热门视频列表JSON字符串' })
  @IsOptional()
  @IsString()
  items?: string;

  @ApiPropertyOptional({ description: '任务信息和价格列表JSON字符串' })
  @IsOptional()
  @IsString()
  task_infos?: string;

  @ApiProperty({ description: '爬取日期' })
  @IsDateString()
  crawled_at: Date;

  @ApiPropertyOptional({ description: '来源页码' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  page_num?: number;

  @ApiPropertyOptional({ description: '来源URL' })
  @IsOptional()
  @IsString()
  source_url?: string;
}